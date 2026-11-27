// Jenkinsfile - Practical Session 5 - MUGISHA Johnson (26RP02147)
// Declarative pipeline for Jenkins on Windows (bat steps).
//   Part 1 (Task 1): Checkout, Install Dependencies, Build, Test, Deploy to Staging
//   Part 2 (Task 2): Docker Build, Docker Push, Deploy Container, Smoke Test
pipeline {
    agent any

    options {
        timestamps()                       // time on every console line
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        WEB_DIR        = 'web-app'
        IMAGE          = 'mugishaj/my-web-app'      // Docker Hub repository
        DOCKERHUB_CRED = 'mugisha-dockerhub'        // Jenkins credential ID (token is stored in Jenkins only)
        CONTAINER      = 'my-web-app'
        APP_PORT       = '8081'                     // host port (8080 is used by Jenkins itself)
        STAGING_DIR    = "${env.JENKINS_HOME}\\staging\\study-planner"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                bat 'git log -1 --format="Commit %%h by %%an: %%s"'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir(env.WEB_DIR) {
                    bat 'node -v && npm -v'
                    bat 'npm ci'
                }
            }
        }

        stage('Build') {
            steps {
                dir(env.WEB_DIR) {
                    bat 'set RELEASE_VERSION=build-%BUILD_NUMBER% && npm run build'
                }
            }
        }

        stage('Test') {
            steps {
                dir(env.WEB_DIR) {
                    bat 'npm test'
                }
            }
            post {
                always {
                    junit testResults: "${env.WEB_DIR}/junit.xml"
                }
            }
        }

        stage('Deploy to Staging') {
            steps {
                bat """
                    if exist "${env.STAGING_DIR}" rmdir /s /q "${env.STAGING_DIR}"
                    mkdir "${env.STAGING_DIR}"
                    copy /Y "${env.WEB_DIR}\\public\\*" "${env.STAGING_DIR}\\"
                    dir "${env.STAGING_DIR}"
                """
            }
        }

        stage('Docker Build') {
            steps {
                dir(env.WEB_DIR) {
                    bat 'docker version --format "Docker {{.Server.Version}} is reachable from Jenkins"'
                    bat 'docker build --build-arg RELEASE_VERSION=build-%BUILD_NUMBER% -t %IMAGE%:%BUILD_NUMBER% -t %IMAGE%:latest .'
                }
            }
        }

        stage('Docker Push') {
            steps {
                withCredentials([usernamePassword(credentialsId: env.DOCKERHUB_CRED,
                                                  usernameVariable: 'HUB_USER',
                                                  passwordVariable: 'HUB_TOKEN')]) {
                    // "|| exit /b 1" makes the stage fail if a command fails (a bat block
                    // otherwise only reports the exit code of its last line)
                    bat '''
                        set DOCKER_CONFIG=%WORKSPACE%\\docker-login
                        powershell -NoProfile -Command "$env:HUB_TOKEN.Trim() | docker login --username $env:HUB_USER.Trim().ToLower() --password-stdin; exit $LASTEXITCODE" || exit /b 1
                        docker push %IMAGE%:%BUILD_NUMBER% || exit /b 1
                        docker push %IMAGE%:latest || exit /b 1
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy Container') {
            steps {
                bat '''
                    docker stop %CONTAINER% 2>nul
                    docker rm %CONTAINER% 2>nul
                    docker run -d --name %CONTAINER% --restart unless-stopped -p %APP_PORT%:80 %IMAGE%:latest || exit /b 1
                    docker ps --filter "name=%CONTAINER%" --format "{{.Names}}  {{.Image}}  {{.Status}}  {{.Ports}}"
                '''
            }
        }

        stage('Smoke Test') {
            steps {
                bat '''
                    ping -n 4 127.0.0.1 > nul
                    curl -sf http://localhost:%APP_PORT%/status || exit /b 1
                    curl -sf http://localhost:%APP_PORT%/ | findstr /C:"Study Planner" || exit /b 1
                '''
            }
        }
    }

    post {
        always {
            bat 'if exist "%WORKSPACE%\\docker-login" rmdir /s /q "%WORKSPACE%\\docker-login"'
        }
        success { echo "SUCCESS - Study Planner is live at http://localhost:${env.APP_PORT}" }
        failure { echo 'FAILED - read the console output to find the failing stage' }
    }
}
