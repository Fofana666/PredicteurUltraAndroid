plugins { id("com.android.application") }

android {
    namespace = "com.fofana.revisioninfas.test"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.fofana.revisioninfas.test"
        minSdk = 23
        targetSdk = 35
        versionCode = 12
        versionName = "0.12.0-test"
    }
    buildTypes {
        debug { applicationIdSuffix = ""; isDebuggable = true }
        release { isMinifyEnabled = false }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint { abortOnError = true }
}

dependencies { testImplementation("junit:junit:4.13.2") }
