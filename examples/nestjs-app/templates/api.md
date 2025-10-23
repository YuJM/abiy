# {{ apiName }} API Documentation

> Version: {{ version }}

## Overview

{{ description }}

## Base URL

```
{{ baseUrl }}
```

## Endpoints

{% for endpoint in endpoints %}
### {{ endpoint.method }} {{ endpoint.path }}

**Description**: {{ endpoint.description }}

{% if endpoint.parameters %}
**Parameters**:
{% for param in endpoint.parameters %}
- `{{ param.name }}` ({{ param.type }}){% if param.required %} *required*{% endif %} - {{ param.description }}
{% endfor %}
{% endif %}

{% if endpoint.response %}
**Response Example**:
```json
{{ endpoint.response }}
```
{% endif %}

---
{% endfor %}

## Error Codes

{% for error in errorCodes %}
- **{{ error.code }}**: {{ error.message }}
{% endfor %}

---
*Generated with @comneed/textby in NestJS*
