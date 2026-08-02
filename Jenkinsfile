pipeline {
    agent any

    environment {
        PROJECT_ID   = "your-gcp-project-id"
        GCR_HOSTNAME = "gcr.io"
        IMAGE_NAME   = "${GCR_HOSTNAME}/${PROJECT_ID}/ai-crafters-chatbot"
        IMAGE_TAG    = "${env.BUILD_NUMBER}"
        MIG_NAME     = "chatbot-mig"
        MIG_REGION   = "europe-west1"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install & Test') {
            agent {
                docker {
                    image 'node:20'
                }
            }
            steps {
                sh 'npm ci'
                sh 'npm test'
            }
        }

        stage('Docker Build') {
            steps {
                sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
                sh "docker build -t ${IMAGE_NAME}:latest ."
            }
        }

        stage('Push To GCR') {
            steps {
                withCredentials([file(credentialsId: 'gcp-service-account',
                                      variable: 'GCP_KEY')]) {
                    sh """
                        gcloud auth activate-service-account \
                          --key-file=${GCP_KEY}
                        gcloud config set project ${PROJECT_ID}
                        gcloud auth configure-docker --quiet
                        docker push ${IMAGE_NAME}:${IMAGE_TAG}
                        docker push ${IMAGE_NAME}:latest
                    """
                }
            }
        }

        stage('Deploy To MIG') {
            steps {
                withCredentials([file(credentialsId: 'gcp-service-account',
                                      variable: 'GCP_KEY')]) {
                    sh """
                        gcloud auth activate-service-account \
                          --key-file=${GCP_KEY}
                        gcloud config set project ${PROJECT_ID}
                        gcloud compute instance-groups managed \
                          rolling-action replace ${MIG_NAME} \
                          --region=${MIG_REGION} \
                          --max-surge=1 \
                          --max-unavailable=0
                    """
                }
            }
        }

    }

    post {
        success {
            echo "✅ Build #${IMAGE_TAG} deployed successfully to GCP MIG"
        }
        failure {
            echo "❌ Build #${IMAGE_TAG} failed"
        }
    }
}
