# Quick Start - Logging Configuration

## Basic Setup

1. **Copy environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` for your needs:**

### Development Mode (Verbose)
```env
LOG_LEVEL=debug
CONSOLE_LOG_LEVEL=debug
FILE_LOG_ENABLED=true
FILE_LOG_LEVEL=debug
```

### Production Mode (File + Syslog)
```env
LOG_LEVEL=info
CONSOLE_LOG_LEVEL=info
FILE_LOG_ENABLED=true
FILE_LOG_DIR=/var/log/api-permissions-sync
FILE_LOG_MAX_SIZE=50m
FILE_LOG_MAX_FILES=30d
SYSLOG_ENABLED=true
SYSLOG_HOST=your-syslog-server.com
SYSLOG_PORT=514
SYSLOG_PROTOCOL=tcp4
```

### CI/CD Mode (Console Only)
```env
LOG_LEVEL=info
CONSOLE_LOG_LEVEL=info
FILE_LOG_ENABLED=false
SYSLOG_ENABLED=false
```

## Test Logging

```bash
node test-logging.js
```

## View Logs

```bash
# View all logs
cat logs/api-permissions-sync-$(date +%Y-%m-%d).log

# View errors only
cat logs/api-permissions-sync-error-$(date +%Y-%m-%d).log

# Follow logs in real-time
tail -f logs/api-permissions-sync-*.log
```

## Log Levels

| Level | When to Use |
|-------|-------------|
| `error` | Production issues, failed API calls |
| `warn` | Potential issues, missing data |
| `info` | Normal operations (default) |
| `debug` | Detailed debugging information |

## Common Configurations

### Maximum Verbosity (Debugging)
```env
LOG_LEVEL=debug
CONSOLE_LOG_LEVEL=debug
FILE_LOG_LEVEL=debug
```

### Minimal Logging (CI/CD)
```env
LOG_LEVEL=warn
CONSOLE_LOG_LEVEL=warn
FILE_LOG_ENABLED=false
```

### Production with Centralized Logging
```env
LOG_LEVEL=info
FILE_LOG_ENABLED=true
FILE_LOG_MAX_FILES=7d
SYSLOG_ENABLED=true
SYSLOG_HOST=logs.papertrailapp.com
SYSLOG_PORT=12345
SYSLOG_PROTOCOL=tcp4
```

## Troubleshooting

### Logs not appearing?
- Check `FILE_LOG_ENABLED=true`
- Verify directory permissions
- Ensure `LOG_LEVEL` isn't too restrictive

### Files too large?
- Reduce `FILE_LOG_MAX_SIZE` (e.g., `10m`)
- Lower `FILE_LOG_MAX_FILES` (e.g., `7d`)
- Set `FILE_LOG_LEVEL=warn`

### Syslog not working?
- Test connectivity: `nc -zv <host> <port>`
- Try UDP instead of TCP: `SYSLOG_PROTOCOL=udp4`
- Check firewall rules

## See Full Documentation

📖 [LOGGING.md](./LOGGING.md) - Complete guide with examples, Docker integration, monitoring tips, and more.
