/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "908b693e11ce49a8ed45f3d670816fd2"
  }, {
    "url": "pwa-512x512.png",
    "revision": "a3bfee5035eb6f175bc35ab51c8dc16a"
  }, {
    "url": "pwa-192x192.png",
    "revision": "b0f92dde3099f475bbb9aacdca7da30f"
  }, {
    "url": "index.html",
    "revision": "23f74365746612907c1a92b994e9355f"
  }, {
    "url": "icon.svg",
    "revision": "63b2baf241892d8327834779061a3640"
  }, {
    "url": "favicon.ico",
    "revision": "b68f3c7387732be2c4f3efc181fdca16"
  }, {
    "url": "favicon-32x32.png",
    "revision": "3398323a1e6ec6c231c4477e0f6d4827"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e29e82bb3e38a3e2472a4ec6d8ce4269"
  }, {
    "url": "src/assets/images/jharkhand_life_icon_1798177848514.jpg",
    "revision": "0f94707923e5e5727d09611c042130b4"
  }, {
    "url": "assets/workbox-window.prod.es5-XocebZZQ.js",
    "revision": null
  }, {
    "url": "assets/index-noZ5uomP.js",
    "revision": null
  }, {
    "url": "assets/index-C9cOwJWc.css",
    "revision": null
  }, {
    "url": "assets/aistudio/unnamed_2d88b803.webp",
    "revision": null
  }, {
    "url": "assets/aistudio/bol-bam_a59233c8.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151410_Instagram_70b88331.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151358_Instagram_82565b29.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151346_Instagram_5bb0df55.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151335_Instagram_0622e3f3.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151330_Instagram_b7cea894.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151325_Instagram_1a49ce0d.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151316_Instagram_0ec2f79c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151308_Instagram_9d500f55.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151301_Instagram_94d7263d.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151224_Instagram_385ca2ea.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151208_Instagram_de9ae52c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151158_Instagram_7a5aacb1.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151151_Instagram_3ebc7878.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151142_Instagram_7a8ff099.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151138_Instagram_eff3b954.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151125_Instagram_40d2fee0.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151120_Instagram_bbd25704.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151117_Instagram_619b96d2.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151114_Instagram_609ddbc7.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151111_Instagram_2129bc06.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151107_Instagram_ea56cdc6.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151104_Instagram_5ac3d1ab.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230_151046_Instagram_16defa5c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-185025_1ae30f9f.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-185018_17ebdbc8.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-185016_d1564c5c.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-185000_f72e83db.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-184957_10055a92.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-184952_9fe57e27.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-184940_330bb3e2.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-184933_2c051ec0.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261230-184930_01b6e537.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261229_210540_Gallery_7cf1841e.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195955_Maps_1f770ff7.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195940_Maps_4b9c8537.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195936_Maps_29f4e93a.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195926_Maps_36d7f566.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195922_Maps_094643f5.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195911_Maps_82d02a32.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261227_195906_Maps_f216fb79.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128_202746_Instagram_824f195f.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128_202708_Instagram_407b9241.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128_202608_Instagram_81201282.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128_202418_Instagram_09c83ed4.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/History1_ebed1b97.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1798597218049_4def916c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1798597216533_a0710982.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1798597214955_31f938a8.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1798597213532_014159f9.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e29e82bb3e38a3e2472a4ec6d8ce4269"
  }, {
    "url": "favicon-32x32.png",
    "revision": "3398323a1e6ec6c231c4477e0f6d4827"
  }, {
    "url": "favicon.ico",
    "revision": "b68f3c7387732be2c4f3efc181fdca16"
  }, {
    "url": "icon.svg",
    "revision": "63b2baf241892d8327834779061a3640"
  }, {
    "url": "pwa-192x192.png",
    "revision": "b0f92dde3099f475bbb9aacdca7da30f"
  }, {
    "url": "pwa-512x512.png",
    "revision": "a3bfee5035eb6f175bc35ab51c8dc16a"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "908b693e11ce49a8ed45f3d670816fd2"
  }, {
    "url": "manifest.webmanifest",
    "revision": "ecaecb1a8591584c9b642d3a9707e18e"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/downloads\//]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
