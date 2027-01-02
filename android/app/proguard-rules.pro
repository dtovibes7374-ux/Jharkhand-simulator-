# Preserve WebView JavaScript interfaces & asset loader classes under R8 full mode
-keepattributes JavascriptInterface,Signature,InnerClasses,EnclosingMethod
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.abhishagaming.jharkhandlife.MainActivity$AndroidAppBridge { *; }
-keep class androidx.webkit.** { *; }
-dontwarn androidx.webkit.**
