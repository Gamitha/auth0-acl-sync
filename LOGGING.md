# Logging Configuration Guide

## Overview

The API Permissions Sync tool uses Winston logging library with support for:
- **Console logging** - Colored, formatted output to terminal
- **File logging** - Daily rotating log files with size limits
- **Syslog** - Remote logging to syslog servers

## Log Levels

Available log levels (from highest to lowest priority):
- `error` - Error messages only
- `warn` - Warnings and errors
- `info` - Informational messages (default)
- `debug` - Detailed debugging information

## Configuration

### Environment Variables

#### Global Log Level
```env
LOG_LEVEL=info
```

#### Console Logging
Always enabled. Control the verbosity:
```env
CONSOLE_LOG_LEVEL=info
```

#### File Logging
```env
# Enable/disable file logging
FILE_LOG_ENABLED=true

# Log level for file output
FILE_LOG_LEVEL=info

# Directory for log files
FILE_LOG_DIR=./logs

# Maximum size per log file (supports: k, m, g)
FILE_LOG_MAX_SIZE=20m

# Number of days to keep log files, or max number of files
FILE_LOG_MAX_FILES=14d
```

**File Naming Pattern:**
- Main logs: `api-permissions-sync-YYYY-MM-DD.log`
- Error logs: `api-permissions-sync-error-YYYY-MM-DD.log`

**Rotation Strategy:**
- Daily rotation (new file each day)
- Size-based rotation (creates new file when max size reached)
- Automatic cleanup of old files

#### Syslog Configuration
```env
# Enable syslog
SYSLOG_ENABLED=true

# Syslog server host
SYSLOG_HOST=localhost

# Syslog server port
SYSLOG_PORT=514

# Protocol: udp4, tcp4, or unix
SYSLOG_PROTOCOL=udp4

# Log level for syslog
SYSLOG_LEVEL=info

# Application name in syslog
SYSLOG_APP_NAME=api-permissions-sync
```

## Examples

### Example 1: Development (Verbose Console, No File)
```env
LOG_LEVEL=debug
CONSOLE_LOG_LEVEL=debug
FILE_LOG_ENABLED=false
SYSLOG_ENABLED=false
```

### Example 2: Production (Info to All Destinations)
```env
LOG_LEVEL=info
CONSOLE_LOG_LEVEL=info
FILE_LOG_ENABLED=true
FILE_LOG_LEVEL=info
FILE_LOG_DIR=/var/log/api-permissions-sync
FILE_LOG_MAX_SIZE=50m
FILE_LOG_MAX_FILES=30d
SYSLOG_ENABLED=true
SYSLOG_HOST=syslog.example.com
SYSLOG_PORT=514
SYSLOG_PROTOCOL=tcp4
```

### Example 3: CI/CD (Console Only, Minimal)
```env
LOG_LEVEL=info
CONSOLE_LOG_LEVEL=info
FILE_LOG_ENABLED=false
SYSLOG_ENABLED=false
```

### Example 4: Debugging Issues
```env
LOG_LEVEL=debug
CONSOLE_LOG_LEVEL=debug
FILE_LOG_ENABLED=true
FILE_LOG_LEVEL=debug
FILE_LOG_MAX_FILES=7d
```

## Log Format

### Console Output (Colored)
```
2025-11-18 14:30:45 [info]: 🚀 Starting API Permissions Sync...
2025-11-18 14:30:45 [info]: ✓ Configuration validated
2025-11-18 14:30:46 [info]: ✓ Found 8 endpoints
2025-11-18 14:30:47 [info]: ✓ Generated 6 unique permissions
2025-11-18 14:30:48 [info]: ✅ Sync completed successfully!
```

### File Output
```
2025-11-18 14:30:45 [info]: 🚀 Starting API Permissions Sync...
2025-11-18 14:30:45 [debug]: Swagger source: ./swagger.json
2025-11-18 14:30:45 [debug]: Parsing Swagger from file: ./swagger.json
2025-11-18 14:30:46 [debug]: Successfully parsed Swagger specification (version: 3.0.0)
2025-11-18 14:30:46 [debug]: Extracted 8 endpoints from Swagger specification
```

### Error Logs with Stack Traces
```
2025-11-18 14:35:22 [error]: ❌ Error: Failed to get Auth0 access token: Invalid credentials
{stack: "Error: Failed to get Auth0 access token..."}
```

## Syslog Integration

### Supported Protocols
- **UDP (udp4)** - Default, fire-and-forget
- **TCP (tcp4)** - Reliable, connection-oriented
- **Unix socket (unix)** - Local IPC

### Common Syslog Servers
- **rsyslog** - Linux default
- **syslog-ng** - Advanced filtering
- **Papertrail** - Cloud-based log management
- **Loggly** - SaaS log aggregation
- **Graylog** - Self-hosted log management

### Example: Papertrail Setup
```env
SYSLOG_ENABLED=true
SYSLOG_HOST=logs.papertrailapp.com
SYSLOG_PORT=12345
SYSLOG_PROTOCOL=tcp4
SYSLOG_LEVEL=info
```

## Docker Integration

### Docker Compose with File Logging
```yaml
services:
  api-permissions-sync:
    build: .
    volumes:
      - ./logs:/app/logs
    environment:
      FILE_LOG_ENABLED: "true"
      FILE_LOG_DIR: /app/logs
```

### Docker with Syslog Driver
```yaml
services:
  api-permissions-sync:
    build: .
    logging:
      driver: syslog
      options:
        syslog-address: "tcp://syslog.example.com:514"
        tag: "api-permissions-sync"
```

## Monitoring and Alerting

### Log Analysis Tools
- **grep/awk** - Command-line filtering
- **ELK Stack** - Elasticsearch, Logstash, Kibana
- **Splunk** - Enterprise log management
- **Datadog** - APM and logging

### Example: Find All Errors
```bash
grep "\[error\]" logs/api-permissions-sync-*.log
```

### Example: Count Sync Operations
```bash
grep "Sync completed successfully" logs/api-permissions-sync-*.log | wc -l
```

## Troubleshooting

### Logs Not Appearing
1. Check `FILE_LOG_ENABLED=true`
2. Verify directory exists and has write permissions
3. Check `LOG_LEVEL` is not set too high (e.g., `error` only)

### Log Files Growing Too Large
1. Reduce `FILE_LOG_MAX_SIZE` (e.g., from `20m` to `10m`)
2. Decrease `FILE_LOG_MAX_FILES` (e.g., from `14d` to `7d`)
3. Set `FILE_LOG_LEVEL=warn` or `error`

### Syslog Not Working
1. Verify syslog server is reachable: `nc -zv <host> <port>`
2. Check firewall rules allow UDP/TCP on syslog port
3. Try different protocol (udp4 vs tcp4)
4. Enable debug logging: `LOG_LEVEL=debug`

### Performance Issues
- Disable file logging in high-throughput environments
- Use `info` or `warn` level instead of `debug`
- Use UDP syslog instead of TCP for better performance

## Best Practices

1. **Development**: Use `debug` level with console and file logging
2. **Staging**: Use `info` level with file logging and syslog
3. **Production**: Use `info` or `warn` level, always enable syslog for centralized monitoring
4. **CI/CD**: Use `info` level with console only for build logs
5. **Rotate Logs**: Keep 7-14 days for troubleshooting, more for compliance
6. **Monitor Disk Space**: Set up alerts when log directory reaches capacity
7. **Centralize Logs**: Always use syslog or log aggregation in production
