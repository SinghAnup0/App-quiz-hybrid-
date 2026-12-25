plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "in.parikshawala.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "in.parikshawala.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        // Primary GitHub raw updater URL (auto-packed by .github/workflows/pack-ui.yml)
        buildConfigField(
            "String",
            "GITHUB_MANIFEST_URL",
            "\"https://raw.githubusercontent.com/SinghAnup0/App-quiz-hybrid-/main/manifest.json\""
        )
        // Optional Google Drive fallback direct download URL for manifest.json
        // Example: https://drive.google.com/uc?export=download&id=YOUR_MANIFEST_FILE_ID
        buildConfigField(
            "String",
            "DRIVE_MANIFEST_URL",
            "\"\""
        )
        // Public Google Drive folder ID fallback reference
        buildConfigField(
            "String",
            "DRIVE_FOLDER_ID",
            "\"1KeAxFkej1x2BGQL9nyKLN9GFEdMks9V7\""
        )
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
