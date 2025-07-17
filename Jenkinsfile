pipeline {
    agent any
    environment {
        DEPLOY_PATH = '/var/www/frontend'
        GITEA_CREDENTIALS = credentials('gitea-credentials')
    }
    stages {
        stage('Checkout') {
            steps {
                git url: 'http://gitea.lan:3000/dfadebi01/accelerate_pl_frontend.git', branch: 'main', credentialsId: 'gitea-credentials'
            }
        }
        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }
        stage('Lint and Test') {
            steps {
                sh 'npm run lint'
                sh 'npm run test:unit'  // Ajustez selon vos scripts de test
            }
        }
        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                sh 'sudo rm -rf ${DEPLOY_PATH}/dist'
                sh 'sudo mkdir -p ${DEPLOY_PATH}/dist'
                sh 'sudo cp -r dist/* ${DEPLOY_PATH}/dist/'
                sh 'sudo chown -R :www-data ${DEPLOY_PATH}/dist'
                sh 'sudo chmod -R 775 ${DEPLOY_PATH}/dist'
                sh 'sudo systemctl restart nginx'
            }
        }
    }
    post {
        success {
            echo 'Déploiement frontend réussi !'
        }
        failure {
            echo 'Échec du déploiement frontend.'
        }
    }
}


