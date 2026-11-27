# Practical Session 5 – MUGISHA Johnson (26RP02147)

RP-Kigali College · DevOps Y4 IT

| Activity | Where | What runs |
|---|---|---|
| 1. Jenkins pipeline | `web-app/Jenkinsfile` (Jenkins job `mugisha-study-planner`, script from SCM) | Checkout → npm ci → build → `npm test` (JUnit) → staging copy |
| 2. Jenkins + Docker | same Jenkinsfile | build `mugishaj/my-web-app`, push to Docker Hub (credential `mugisha-dockerhub`), run container `my-web-app` on port **8081** |
| 3. Kubernetes | `kubernetes/` | Minikube profile `mugisha`, Deployment with 2 replicas, NodePort Service 30007 → "Hello, Kubernetes!" |
| 4. GitHub Actions | `.github/workflows/release.yml` | on tag `v*.*.*` or manual run: test, build, push `ghcr.io/johnsonmugisha/study-planner`, create GitHub Release |

## Web app (`web-app/`)

The web app is a static "Study Planner" page. `site.js` builds it into `public/`, and Nginx serves it in Docker. There are no runtime npm packages; the tests use Node's built-in `node:test` runner.

```powershell
cd web-app
npm ci
npm test
npm run build
```

## Kubernetes demo

```powershell
minikube start -p mugisha --driver=docker
kubectl config use-context mugisha
cd kubernetes
docker build -t my-nodejs-app:latest .
minikube image load my-nodejs-app:latest -p mugisha
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
kubectl get deployments,pods,services
minikube service nodejs-app-service --url -p mugisha   # keep this window open
```

## Release

```powershell
git tag v1.0.0
git push origin v1.0.0
```

Port 8081 is used for the app because Jenkins already uses 8080 on this computer.
