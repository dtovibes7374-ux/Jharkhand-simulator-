import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val keystorePropsFile = rootProject.file("keystore.properties")
val keystoreProps = Properties()
if (keystorePropsFile.exists()) {
    keystorePropsFile.inputStream().use { keystoreProps.load(it) }
}
val keystoreStorePath: String? = keystoreProps.getProperty("storeFile")?.trim()?.takeIf { it.isNotEmpty() }
val hasValidReleaseKeystore =
    keystorePropsFile.exists() &&
        keystoreStorePath != null &&
        rootProject.file(keystoreStorePath).isFile &&
        !keystoreProps.getProperty("storePassword").isNullOrBlank() &&
        !keystoreProps.getProperty("keyAlias").isNullOrBlank() &&
        !keystoreProps.getProperty("keyPassword").isNullOrBlank()

android {
    namespace = "com.abhishagaming.jharkhandlife"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.abhishagaming.jharkhandlife"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        if (hasValidReleaseKeystore && keystoreStorePath != null) {
            create("release") {
                storeFile = rootProject.file(keystoreStorePath)
                storePassword = keystoreProps.getProperty("storePassword")
                keyAlias = keystoreProps.getProperty("keyAlias")
                keyPassword = keystoreProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (hasValidReleaseKeystore) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
        debug {
            isDebuggable = true
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    androidResources {
        noCompress += listOf("html", "js", "css", "json", "webmanifest", "png", "jpg", "webp", "svg", "woff2", "mp3")
    }

    bundle {
        language {
            enableSplit = false
        }
        density {
            enableSplit = true
        }
        abi {
            enableSplit = true
        }
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.0")
    implementation("androidx.webkit:webkit:1.11.0")
}
