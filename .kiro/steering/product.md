---
inclusion: manual
---

# Product Guidelines

## Production System Requirements

**This is a high-traffic production system. Every feature must be designed for statelessness and horizontal scalability.**

## Core Principles

### Statelessness
- All application components must be stateless
- No server-side session storage
- Use JWT tokens for authentication state
- Database handles all persistent state
- Cache layers must be distributed (Redis)

### Horizontal Scalability
- Design for multiple server instances
- Use load balancers for traffic distribution
- Database connections must be pooled
- Implement proper connection limits
- Use CDN for static assets

### Performance Requirements
- API response times < 200ms for 95th percentile
- Database queries optimized with proper indexing
- Implement caching strategies at multiple layers
- Use pagination for large data sets
- Minimize database round trips

### Reliability Standards
- 99.9% uptime requirement
- Graceful degradation for service failures
- Circuit breaker patterns for external dependencies
- Comprehensive error handling and logging
- Health check endpoints for monitoring

### Security Considerations
- All data encrypted in transit and at rest
- Input validation and sanitization
- Rate limiting on all public endpoints
- Proper authentication and authorization
- Regular security audits and updates

## Architecture Constraints

- Microservices architecture preferred
- Event-driven communication between services
- Database per service pattern
- API-first design approach
- Container-based deployment (Docker/Kubernetes)