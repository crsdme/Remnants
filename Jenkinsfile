pipeline {
  agent any
  stages {
    stage('Pull latest changes') {
      steps {
        dir('/home/remnants/dev.rmnt.me') {
          sh 'git pull'
        }
      }
    }
    stage('Stop') {
      steps {
        dir('/home/remnants/dev.rmnt.me') {
          sh 'docker compose stop || true'
        }
      }
    }
    stage('Build backend') {
      steps {
        dir('/home/remnants/dev.rmnt.me') {
          sh 'BUILDKIT_MAX_PARALLELISM=1 docker compose build --pull backend'
        }
      }
    }
    stage('Build frontend') {
      steps {
        dir('/home/remnants/dev.rmnt.me') {
          sh 'BUILDKIT_MAX_PARALLELISM=1 docker compose build --pull frontend'
        }
      }
    }
    stage('Up') {
      steps {
        dir('/home/remnants/dev.rmnt.me') {
          sh 'docker compose up -d --no-build'
        }
      }
    }
  }
}
