pipeline {
    agent any
    tools {
        nodejs 'Node 20'
    }
    environment {
        DEPLOY_SERVER = 'deploy@app.lan'
        DEPLOY_PATH = '/var/www/frontend'
    }
    stages {
        stage('Checkout') {
            steps {
                git url: 'git@gitea.lan:dfadebi01/accelerate_frontend.git', credentialsId: 'deploy-ssh-key'
            }
        }
        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }
        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }
        stage('Deploy') {
            steps {
                sshPublisher(
                    publishers: [
                        sshPublisherDesc(
                            configName: 'app-lan',
                            transfers: [
                                sshTransfer(
                                    sourceFiles: 'dist/**/*',
                                    remoteDirectory: "${DEPLOY_PATH}",
                                    removePrefix: 'dist',
                                    cleanRemote: true
                                )
                            ]
                        )
                    ]
                )
            }
        }
    }
}