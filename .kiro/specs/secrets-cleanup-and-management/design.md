# Design Document

## Overview

This design addresses the critical security vulnerability where Twilio credentials and potentially other sensitive data have been committed to the git repository, causing GitHub push protection to block commits. The solution implements a comprehensive secrets management system that removes existing secrets from git history and prevents future secret leaks through environment-based configuration and automated validation.

Based on code analysis, the current system has hardcoded credentials in multiple Python files (`new2withthree_alert.py`, `ui.py`) and attempts to import from a `config.py` file in others (`violence_detection.py`). The design will standardize this approach across all files while ensuring no secrets are committed.

## Architecture

### Component Overview

```mermaid
graph TB
    A[Git Repository Cleanup] --> B[Environment Configuration System]
    B --> C[Application Configuration Manager]
    C --> D[Service Integrations]
    D --> E[Validation & Security Hooks]
    
    subgraph "External Services"
        F[Email/SMTP]
        G[Telegram Bot]
        H[Twilio API]
    end
    
    D --> F
    D --> G
    D --> H
    
    subgraph "Security Layer"
        I[Pre-commit Hooks]
        J[Secret Scanner]
        K[Environment Validator]
    end
    
    E --> I
    E --> J
    E --> K
```

### Data Flow

1. **Repository Cleanup**: Remove all traces of secrets from git history
2. **Configuration Loading**: Load secrets from environment variables at runtime
3. **Service Integration**: Initialize external services with environment-based credentials
4. **Validation**: Ensure all required environment variables are present before application start
5. **Prevention**: Block future commits containing secrets through automated scanning

## Components and Interfaces

### 1. Repository Cleanup Component

**Purpose**: Remove all sensitive data from git history and current files

**Key Operations**:
- Scan repository for Twilio credentials and other sensitive patterns
- Use BFG Repo-Cleaner or git filter-branch to remove secrets from history
- Update affected files to use environment variables
- Force push cleaned repository

**Files to Clean**:
- `new2withthree_alert.py` (contains hardcoded Twilio credentials)
- `ui.py` (contains hardcoded email/telegram credentials)
- Any other files containing sensitive data

### 2. Environment Configuration System

**Purpose**: Centralized management of environment-based configuration

**Configuration Structure**:
```python
# config_manager.py
import os
from typing import Optional

class ConfigManager:
    def __init__(self):
        self.email_address = self._get_required_env('EMAIL_ADDRESS')
        self.email_password = self._get_required_env('EMAIL_PASSWORD')
        self.recipient_email = self._get_required_env('RECIPIENT_EMAIL')
        self.telegram_bot_token = self._get_required_env('TELEGRAM_BOT_TOKEN')
        self.telegram_channel_id = self._get_required_env('TELEGRAM_CHANNEL_ID')
        self.twilio_account_sid = self._get_required_env('TWILIO_ACCOUNT_SID')
        self.twilio_auth_token = self._get_required_env('TWILIO_AUTH_TOKEN')
    
    def _get_required_env(self, key: str) -> str:
        value = os.getenv(key)
        if not value:
            raise ValueError(f"Required environment variable {key} is not set")
        return value
```

**Environment Variables Required**:
- `EMAIL_ADDRESS`: SMTP email address for alerts
- `EMAIL_PASSWORD`: SMTP password or app-specific password
- `RECIPIENT_EMAIL`: Email address to receive alerts
- `TELEGRAM_BOT_TOKEN`: Telegram bot token for notifications
- `TELEGRAM_CHANNEL_ID`: Telegram channel/chat ID for alerts
- `TWILIO_ACCOUNT_SID`: Twilio account identifier
- `TWILIO_AUTH_TOKEN`: Twilio authentication token

### 3. Application Configuration Manager

**Purpose**: Provide a clean interface for applications to access configuration

**Interface**:
```python
# config.py (template)
from config_manager import ConfigManager

# Initialize configuration
config = ConfigManager()

# Export for backward compatibility
EMAIL_ADDRESS = config.email_address
EMAIL_PASSWORD = config.email_password
RECIPIENT_EMAIL = config.recipient_email
TELEGRAM_BOT_TOKEN = config.telegram_bot_token
TELEGRAM_CHANNEL_ID = config.telegram_channel_id
TWILIO_ACCOUNT_SID = config.twilio_account_sid
TWILIO_AUTH_TOKEN = config.twilio_auth_token
```

### 4. Service Integration Updates

**Purpose**: Update existing code to use the new configuration system

**Files to Update**:
- `violence_detection.py`: Already uses config import pattern (good)
- `ui.py`: Update to use config import instead of hardcoded values
- `new2withthree_alert.py`: Replace hardcoded credentials with config imports

**Integration Pattern**:
```python
# Updated service initialization
try:
    from config import (
        EMAIL_ADDRESS, EMAIL_PASSWORD, RECIPIENT_EMAIL,
        TELEGRAM_BOT_TOKEN, TELEGRAM_CHANNEL_ID,
        TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN
    )
except ImportError as e:
    print(f"Configuration error: {e}")
    print("Please ensure all required environment variables are set.")
    exit(1)
```

### 5. Validation & Security System

**Purpose**: Prevent future secret leaks and validate configuration

**Components**:

#### Pre-commit Hook
```bash
#!/bin/sh
# .git/hooks/pre-commit
python scripts/secret_scanner.py --staged
if [ $? -ne 0 ]; then
    echo "Commit blocked: Potential secrets detected"
    exit 1
fi
```

#### Secret Scanner
```python
# scripts/secret_scanner.py
import re
import sys
from typing import List, Tuple

class SecretScanner:
    PATTERNS = {
        'twilio_sid': r'AC[a-z0-9]{32}',
        'twilio_token': r'[a-z0-9]{32}',
        'email_password': r'[a-zA-Z0-9]{16,}',
        'telegram_token': r'\d{10}:[a-zA-Z0-9_-]{35}',
        'generic_key': r'(?i)(key|token|secret|password)\s*[:=]\s*["\'][^"\']{8,}["\']'
    }
    
    def scan_file(self, filepath: str) -> List[Tuple[str, int, str]]:
        # Implementation to scan files for secret patterns
        pass
```

## Data Models

### Configuration Schema

```python
from dataclasses import dataclass
from typing import Optional

@dataclass
class EmailConfig:
    address: str
    password: str
    recipient: str
    smtp_server: str = "smtp.gmail.com"
    smtp_port: int = 587

@dataclass
class TelegramConfig:
    bot_token: str
    channel_id: str

@dataclass
class TwilioConfig:
    account_sid: str
    auth_token: str

@dataclass
class AppConfig:
    email: EmailConfig
    telegram: TelegramConfig
    twilio: TwilioConfig
    
    @classmethod
    def from_environment(cls) -> 'AppConfig':
        # Load configuration from environment variables
        pass
```

### Environment Template

```bash
# .env.template
# Email Configuration
EMAIL_ADDRESS=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
RECIPIENT_EMAIL=recipient@example.com

# Telegram Configuration
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_CHANNEL_ID=your-channel-id

# Twilio Configuration
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
```

## Error Handling

### Configuration Errors

1. **Missing Environment Variables**:
   - Provide clear error messages indicating which variables are missing
   - Include setup instructions and links to documentation
   - Exit gracefully with non-zero status code

2. **Invalid Credentials**:
   - Validate credentials at startup where possible
   - Provide specific error messages for each service
   - Log errors for debugging while avoiding credential exposure

3. **Service Connection Failures**:
   - Implement retry logic with exponential backoff
   - Graceful degradation when optional services are unavailable
   - Clear logging of service status

### Git Operations Errors

1. **History Cleanup Failures**:
   - Backup repository before cleanup operations
   - Provide rollback instructions if cleanup fails
   - Validate cleanup success before proceeding

2. **Push Protection Bypass**:
   - Document the GitHub secret allowlist process
   - Provide alternative cleanup methods if initial approach fails

## Testing Strategy

### Unit Tests

1. **Configuration Manager Tests**:
   - Test environment variable loading
   - Test error handling for missing variables
   - Test configuration validation

2. **Secret Scanner Tests**:
   - Test pattern matching for various secret types
   - Test false positive handling
   - Test file scanning functionality

### Integration Tests

1. **Service Integration Tests**:
   - Test email sending with test credentials
   - Test Telegram bot functionality
   - Test Twilio API integration

2. **Git Hook Tests**:
   - Test pre-commit hook execution
   - Test secret detection in staged files
   - Test hook bypass scenarios

### Security Tests

1. **Secret Detection Tests**:
   - Test scanner against known secret patterns
   - Test edge cases and obfuscation attempts
   - Validate no secrets remain in cleaned repository

2. **Environment Security Tests**:
   - Test environment variable isolation
   - Test configuration file permissions
   - Validate secure credential storage practices

## Implementation Phases

### Phase 1: Repository Cleanup
1. Backup current repository
2. Identify all files containing secrets
3. Remove secrets from git history using BFG Repo-Cleaner
4. Update .gitignore to prevent future secret commits
5. Force push cleaned repository

### Phase 2: Configuration System
1. Create configuration manager and environment template
2. Update existing Python files to use environment variables
3. Test configuration loading and validation
4. Document environment setup process

### Phase 3: Security Automation
1. Implement secret scanner utility
2. Set up pre-commit hooks
3. Create validation scripts
4. Test automated secret detection

### Phase 4: Documentation and Training
1. Create setup documentation for developers
2. Document environment variable requirements
3. Provide troubleshooting guides
4. Create security best practices documentation