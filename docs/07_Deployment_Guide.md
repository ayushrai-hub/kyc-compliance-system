# Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the KYC Compliance System in various environments, from development to production. It covers infrastructure requirements, deployment procedures, monitoring setup, and maintenance best practices.

## Deployment Environments

### Environment Hierarchy

```
Development → Staging → Production
```

#### Development Environment
- **Purpose**: Local development and testing
- **Resources**: Minimal (2GB RAM, 1 CPU)
- **Database**: SQLite or local PostgreSQL
- **Access**: Development team only
- **Data**: Mock/synthetic data

#### Staging Environment
- **Purpose**: Pre-production testing and validation
- **Resources**: Production-like (4GB RAM, 2 CPUs)
- **Database**: PostgreSQL (staging instance)
- **Access**: QA team, stakeholders
- **Data**: Anonymized production data

#### Production Environment
- **Purpose**: Live system for end users
- **Resources**: Scalable (8GB+ RAM, 4+ CPUs)
- **Database**: PostgreSQL cluster with replication
- **Access**: End users, administrators
- **Data**: Real customer data

## Infrastructure Requirements

### Minimum Requirements

#### Application Server
```yaml
CPU: 2 cores
RAM: 4GB
Storage: 20GB SSD
Network: 1Gbps
OS: Ubuntu 20.04 LTS or later
```

#### Database Server
```yaml
CPU: 4 cores
RAM: 8GB
Storage: 100GB SSD (RAID 10)
Network: 1Gbps
OS: Ubuntu 20.04 LTS or later
PostgreSQL: 14+
```

#### Redis Cache
```yaml
CPU: 1 core
RAM: 2GB
Storage: 10GB SSD
Network: 1Gbps
OS: Ubuntu 20.04 LTS or later
Redis: 7+
```

### Recommended Production Setup

#### Load Balancer
- **Type**: AWS ALB / Nginx
- **Configuration**: SSL termination, health checks
- **Scaling**: Auto-scaling group

#### Application Servers (Cluster)
- **Count**: 3+ instances
- **Type**: AWS EC2 / Kubernetes pods
- **Auto-scaling**: 3-10 instances based on load
- **Health checks**: HTTP endpoint monitoring

#### Database Cluster
- **Primary**: PostgreSQL with streaming replication
- **Read Replicas**: 2+ for read scaling
- **Backup**: Daily automated backups
- **Failover**: Automatic failover configuration

#### Cache Layer
- **Redis Cluster**: 3 nodes for high availability
- **Persistence**: RDB snapshots + AOF
- **Monitoring**: RedisInsight or similar

#### File Storage
- **Type**: AWS S3 / Azure Blob Storage
- **Lifecycle**: Automatic tiering
- **Backup**: Versioning enabled
- **CDN**: CloudFront / Azure CDN

## Deployment Methods

### Method 1: Docker Compose (Development/Small Scale)

#### Prerequisites
```bash
# Install Docker and Docker Compose
sudo apt-get update
sudo apt-get install docker.io docker-compose

# Verify installation
docker --version
docker-compose --version
```

#### Deployment Steps

1. **Clone Repository**
```bash
git clone https://github.com/your-org/kyc-compliance-system.git
cd kyc-compliance-system
```

2. **Configure Environment**
```bash
# Copy environment template
cp .env.example .env

# Edit configuration
nano .env
```

3. **Start Services**
```bash
# Build and start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

4. **Initialize Database**
```bash
# Run migrations
docker-compose exec backend alembic upgrade head

# Create admin user
docker-compose exec backend python -m app.create_admin
```

#### Docker Compose Configuration

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - REACT_APP_API_URL=http://localhost:8000/api/v1
    depends_on:
      - backend
    networks:
      - kyc-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@database:5432/kyc_db
      - REDIS_URL=redis://redis:6379/0
      - SECRET_KEY=${SECRET_KEY}
      - ENVIRONMENT=development
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    depends_on:
      - database
      - redis
    networks:
      - kyc-network

  database:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=kyc_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - kyc-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    networks:
      - kyc-network

volumes:
  postgres_data:

networks:
  kyc-network:
    driver: bridge
```

### Method 2: Kubernetes (Production Scale)

#### Prerequisites
```bash
# Install kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Install Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# Configure kubectl
kubectl config use-context your-cluster-context
```

#### Namespace Setup
```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: kyc-production
  labels:
    environment: production
```

#### ConfigMap
```yaml
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: kyc-config
  namespace: kyc-production
data:
  DATABASE_URL: "postgresql://user:password@postgres-service:5432/kyc_db"
  REDIS_URL: "redis://redis-service:6379/0"
  ENVIRONMENT: "production"
  LOG_LEVEL: "INFO"
  CORS_ORIGINS: "https://kyc.example.com"
```

#### Secrets
```yaml
# k8s/secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: kyc-secrets
  namespace: kyc-production
type: Opaque
stringData:
  SECRET_KEY: "your-secret-key-here"
  POSTGRES_PASSWORD: "your-db-password"
  JWT_SECRET: "your-jwt-secret"
  ENCRYPTION_KEY: "your-encryption-key"
```

#### Backend Deployment
```yaml
# k8s/backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: kyc-production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: your-registry/kyc-backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            configMapKeyRef:
              name: kyc-config
              key: DATABASE_URL
        - name: SECRET_KEY
          valueFrom:
            secretKeyRef:
              name: kyc-secrets
              key: SECRET_KEY
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
```

#### Frontend Deployment
```yaml
# k8s/frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: kyc-production
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: your-registry/kyc-frontend:latest
        ports:
        - containerPort: 80
        env:
        - name: REACT_APP_API_URL
          value: "https://api.kyc.example.com/api/v1"
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "200m"
```

#### Service Definitions
```yaml
# k8s/services.yaml
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: kyc-production
spec:
  selector:
    app: backend
  ports:
  - port: 8000
    targetPort: 8000
  type: ClusterIP
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: kyc-production
spec:
  selector:
    app: frontend
  ports:
  - port: 80
    targetPort: 80
  type: ClusterIP
```

#### Ingress Configuration
```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: kyc-ingress
  namespace: kyc-production
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  tls:
  - hosts:
    - kyc.example.com
    - api.kyc.example.com
    secretName: kyc-tls
  rules:
  - host: kyc.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend-service
            port:
              number: 80
  - host: api.kyc.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: backend-service
            port:
              number: 8000
```

#### Deployment Commands
```bash
# Create namespace
kubectl apply -f k8s/namespace.yaml

# Create ConfigMap and Secrets
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml

# Deploy applications
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml

# Create services
kubectl apply -f k8s/services.yaml

# Configure ingress
kubectl apply -f k8s/ingress.yaml

# Check deployment status
kubectl get all -n kyc-production

# View logs
kubectl logs -f deployment/backend -n kyc-production
```

### Method 3: Cloud Platform (AWS)

#### AWS Infrastructure

##### ECS Cluster Setup
```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name kyc-production

# Register task definition
aws ecs register-task-definition --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster kyc-production \
  --service-name backend-service \
  --task-definition kyc-backend \
  --desired-count 3 \
  --launch-type FARGATE
```

##### RDS PostgreSQL
```bash
# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier kyc-database \
  --db-instance-class db.r5.large \
  --engine postgres \
  --engine-version 15 \
  --master-username admin \
  --master-user-password your-password \
  --allocated-storage 100 \
  --storage-type gp2 \
  --multi-az \
  --backup-retention-period 7
```

##### ElastiCache Redis
```bash
# Create Redis cluster
aws elasticache create-replication-group \
  --replication-group-id kyc-redis \
  --replication-group-description "KYC Redis Cluster" \
  --num-node-groups 1 \
  --replicas-per-node-group 2 \
  --node-type cache.r5.large \
  --engine redis \
  --engine-version 7.0 \
  --automatic-failover-enabled \
  --cache-parameter-group-name default.redis7
```

##### S3 Bucket
```bash
# Create S3 bucket
aws s3api create-bucket \
  --bucket kyc-documents-production \
  --create-bucket-configuration LocationConstraint=us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket kyc-documents-production \
  --versioning-configuration Status=Enabled

# Configure lifecycle
aws s3api put-bucket-lifecycle-configuration \
  --bucket kyc-documents-production \
  --lifecycle-configuration file://lifecycle.json
```

##### Application Load Balancer
```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name kyc-alb \
  --subnets subnet-123456 subnet-789012 \
  --security-groups sg-123456 \
  --scheme internet-facing

# Create target groups
aws elbv2 create-target-group \
  --name backend-targets \
  --protocol HTTP \
  --port 8000 \
  --vpc-id vpc-123456

# Create listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
        pip install pytest pytest-cov
    
    - name: Run tests
      run: pytest --cov=app tests/
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Login to Registry
      uses: docker/login-action@v2
      with:
        registry: your-registry.com
        username: ${{ secrets.REGISTRY_USERNAME }}
        password: ${{ secrets.REGISTRY_PASSWORD }}
    
    - name: Build and push backend
      uses: docker/build-push-action@v4
      with:
        context: ./backend
        push: true
        tags: your-registry/kyc-backend:${{ github.sha }}
    
    - name: Build and push frontend
      uses: docker/build-push-action@v4
      with:
        context: ./frontend
        push: true
        tags: your-registry/kyc-frontend:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure kubectl
      uses: azure/k8s-set-context@v3
      with:
        method: kubeconfig
        kubeconfig: ${{ secrets.KUBE_CONFIG }}
    
    - name: Deploy to Kubernetes
      run: |
        kubectl apply -f k8s/namespace.yaml
        kubectl apply -f k8s/configmap.yaml
        kubectl apply -f k8s/secrets.yaml
        kubectl set image deployment/backend backend=your-registry/kyc-backend:${{ github.sha }} -n kyc-production
        kubectl set image deployment/frontend frontend=your-registry/kyc-frontend:${{ github.sha }} -n kyc-production
        kubectl rollout status deployment/backend -n kyc-production
        kubectl rollout status deployment/frontend -n kyc-production
```

## Monitoring & Logging

### Application Monitoring

#### Prometheus Metrics
```yaml
# k8s/prometheus-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: prometheus
  namespace: monitoring
spec:
  selector:
    app: prometheus
  ports:
  - port: 9090
    targetPort: 9090
```

#### Grafana Dashboards
```json
{
  "dashboard": {
    "title": "KYC System Overview",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m])"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))"
          }
        ]
      }
    ]
  }
}
```

### Log Aggregation

#### ELK Stack Configuration
```yaml
# Filebeat configuration
filebeat.inputs:
- type: container
  paths:
    - /var/lib/docker/containers/*/*.log
  processors:
    - add_kubernetes_metadata:
        host: ${NODE_NAME}
        matchers:
          - logs_path:
              logs_path: "/var/lib/docker/containers/"

output.logstash:
  hosts: ["logstash:5044"]
```

#### Logstash Pipeline
```ruby
# logstash.conf
input {
  beats {
    port => 5044
  }
}

filter {
  if [kubernetes] {
    mutate {
      rename => {
        "kubernetes" => "[@metadata][kubernetes]"
      }
    }
  }
  
  if [message] =~ /^.{1,1024}$/ {
    grok {
      match => { "message" => "%{COMBINEDAPACHELOG}" }
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "kyc-logs-%{+YYYY.MM.dd}"
  }
}
```

## Backup & Recovery

### Database Backup Strategy

#### Automated Backups
```bash
#!/bin/bash
# backup.sh

# Configuration
DB_NAME="kyc_db"
DB_USER="admin"
BACKUP_DIR="/backups/database"
RETENTION_DAYS=30

# Create backup
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/${DB_NAME}_${DATE}.sql.gz"

pg_dump -U ${DB_USER} ${DB_NAME} | gzip > ${BACKUP_FILE}

# Upload to S3
aws s3 cp ${BACKUP_FILE} s3://kyc-backups/database/

# Clean old backups
find ${BACKUP_DIR} -name "*.sql.gz" -mtime +${RETENTION_DAYS} -delete

echo "Backup completed: ${BACKUP_FILE}"
```

#### Cron Job
```bash
# Add to crontab
0 2 * * * /path/to/backup.sh >> /var/log/backup.log 2>&1
```

### Disaster Recovery Plan

#### Recovery Time Objective (RTO): 4 hours
#### Recovery Point Objective (RPO): 1 hour

#### Recovery Procedures

1. **Database Recovery**
```bash
# Restore from backup
gunzip < backup.sql.gz | psql -U admin kyc_db

# Verify restoration
psql -U admin -c "SELECT COUNT(*) FROM documents;" kyc_db
```

2. **Application Recovery**
```bash
# Redeploy application
kubectl apply -f k8s/
kubectl rollout status deployment/backend -n kyc-production
kubectl rollout status deployment/frontend -n kyc-production
```

3. **File Storage Recovery**
```bash
# Restore from S3 versioning
aws s3 cp s3://kyc-documents/ /restore/ --recursive --version-id VERSION_ID
```

## Performance Optimization

### Database Optimization

#### Indexing Strategy
```sql
-- Performance indexes
CREATE INDEX CONCURRENTLY idx_documents_status_created ON documents(status, created_at DESC);
CREATE INDEX CONCURRENTLY idx_documents_customer ON documents(customer_id, created_at DESC);
CREATE INDEX CONCURRENTLY idx_reviews_document ON reviews(document_id, created_at DESC);

-- Full-text search index
CREATE INDEX CONCURRENTLY idx_documents_ocr_text ON documents USING gin(to_tsvector('english', ocr_text));
```

#### Query Optimization
```python
# Use eager loading
documents = session.query(Document)\
    .options(joinedload(Document.reviews))\
    .options(joinedload(Document.versions))\
    .filter(Document.status == 'pending')\
    .all()

# Use selectinload for large collections
documents = session.query(Document)\
    .options(selectinload(Document.reviews))\
    .all()
```

### Caching Strategy

#### Redis Configuration
```python
# Redis cache settings
CACHE_CONFIG = {
    'default_timeout': 300,
    'document_timeout': 3600,
    'user_timeout': 1800,
    'stats_timeout': 60
}

# Cache decorators
@cache.cached(timeout=300, key_prefix='dashboard_stats')
def get_dashboard_stats():
    # Expensive query
    pass

@cache.memoize(timeout=1800)
def get_user_permissions(user_id):
    # User permissions query
    pass
```

### CDN Configuration

#### CloudFront Distribution
```json
{
  "DistributionConfig": {
    "Origins": {
      "Quantity": 1,
      "Items": [
        {
          "Id": "S3Origin",
          "DomainName": "kyc-documents.s3.amazonaws.com",
          "S3OriginConfig": {
            "OriginAccessIdentity": "origin-access-identity/cloudfront/EXAMPLE"
          }
        }
      ]
    },
    "DefaultCacheBehavior": {
      "TargetOriginId": "S3Origin",
      "ViewerProtocolPolicy": "redirect-to-https",
      "MinTTL": 86400,
      "DefaultTTL": 604800,
      "MaxTTL": 2592000
    }
  }
}
```

## Security Hardening

### Network Security

#### Security Groups
```bash
# Database security group
aws ec2 create-security-group \
  --group-name kyc-db-sg \
  --description "KYC Database Security Group"

aws ec2 authorize-security-group-ingress \
  --group-id sg-123456 \
  --protocol tcp \
  --port 5432 \
  --source-group sg-backend
```

#### VPC Configuration
```yaml
# VPC with private subnets
VPC:
  CIDR: 10.0.0.0/16
  Subnets:
    Public:
      - 10.0.1.0/24 (us-east-1a)
      - 10.0.2.0/24 (us-east-1b)
    Private:
      - 10.0.10.0/24 (us-east-1a)
      - 10.0.20.0/24 (us-east-1b)
  NAT Gateway: For private subnet internet access
  Internet Gateway: For public subnet access
```

### Application Security

#### Security Headers
```python
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Content-Security-Policy"] = "default-src 'self'"
    return response
```

#### Rate Limiting
```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/v1/documents")
@limiter.limit("30/minute")
async def get_documents(request: Request):
    pass
```

## Maintenance Procedures

### Regular Maintenance Tasks

#### Daily Tasks
- Monitor system health
- Review error logs
- Check backup status
- Monitor queue lengths

#### Weekly Tasks
- Database maintenance (VACUUM, ANALYZE)
- Log rotation
- Security updates
- Performance review

#### Monthly Tasks
- Full system backup test
- Disaster recovery drill
- Security audit
- Capacity planning

### Update Procedures

#### Blue-Green Deployment
```bash
# Deploy to green environment
kubectl apply -f k8s/ -n kyc-green

# Run smoke tests
./run-smoke-tests.sh https://green.kyc.example.com

# Switch traffic
kubectl patch service backend-service -n kyc-production -p '{"spec":{"selector":{"app":"backend-green"}}}'

# Monitor for issues
kubectl logs -f deployment/backend-green -n kyc-production

# Decommission blue environment (after verification)
kubectl delete deployment backend-blue -n kyc-production
```

## Troubleshooting Guide

### Common Issues

#### High Memory Usage
```bash
# Check memory usage
kubectl top pods -n kyc-production

# Identify memory leaks
kubectl exec -it backend-pod -n kyc-production -- memory_profiler

# Solution: Increase memory limits or optimize code
```

#### Database Connection Issues
```bash
# Check database connectivity
kubectl exec -it backend-pod -n kyc-production -- nc -zv database-service 5432

# Check connection pool
kubectl logs backend-pod -n kyc-production | grep "connection pool"

# Solution: Adjust pool size or fix connection string
```

#### Slow API Response
```bash
# Check API metrics
kubectl exec -it backend-pod -n kyc-production -- curl http://localhost:8000/metrics

# Profile slow endpoints
kubectl exec -it backend-pod -n kyc-production -- py-spy record --pid 1 --output /tmp/profile.svg

# Solution: Optimize queries or add caching
```

## Conclusion

This deployment guide provides comprehensive instructions for deploying the KYC Compliance System across various environments. Following these best practices ensures a secure, scalable, and maintainable deployment that meets enterprise requirements.

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-04  
**Next Review**: 2026-04-04  
**Maintained By**: DevOps Team