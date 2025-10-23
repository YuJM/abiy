# {{ title }}

> {{ description }}

## About

This is the **{{ title }}** documentation site, built with Next.js and powered by TextBy for LLM-friendly content generation.

## Features

{% for feature in features %}
- **{{ feature.name }}**: {{ feature.description }}
{% endfor %}

## Tech Stack

{{ techStack | join: ", " }}

## Getting Started

Visit our documentation at {{ url }} to learn more!

## Contact

- **Email**: {{ contact.email }}
- **GitHub**: {{ contact.github }}

---

*Generated with @comneed/textby - JSON to LLM-friendly markdown converter*
