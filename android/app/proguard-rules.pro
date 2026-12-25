# Preserve WebView JavaScript interfaces & asset loader classes
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
-keep class androidx.webkit.** { *; }
