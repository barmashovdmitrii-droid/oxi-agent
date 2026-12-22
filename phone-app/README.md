# Oxi for Android

[Get the signed APK and setup instructions](https://oxi.chat/android/) · [GitHub release](https://github.com/barmashovdmitrii-droid/oxi-agent/releases/tag/android-v0.14.3-chat)

Oxi 0.14.3-chat (`chat.oxi.phone`) requires Android 8.0+ and ARM64. The app has its own storage, signing certificate and ChatGPT sign-in. It does not import other apps' accounts or messages. Setup downloads additional components. The personal chat works without a Telegram bot. Grant microphone, accessibility, files or contacts only for features you decide to use.

This directory holds the Android release's bundled native components and notices. The Android app is distributed as a signed binary. This repository contains the public agent runtime, not the source of the 0.14.3-chat interface. The separate experiment in [mobile/android](../mobile/android/README.md) is not the distributed app.

## Bundled native libraries

The ARM64 native libraries match these Termux packages. The pinned recipes
specify the corresponding source versions, patches, and build instructions.

- PRoot 5.1.107.104. [Source and Termux build recipe](https://github.com/termux/termux-packages/tree/db2fe1d0b7ab2678496502de144a9bed7c628f5c/packages/proot) · [License notice](licenses/proot.txt)
- libtalloc 2.5.0. [Source and Termux build recipe](https://github.com/termux/termux-packages/tree/bddd9721910e56bc36412a764b4b4f7bbdbb1eb1/packages/libtalloc) · [GPLv3 text](licenses/libtalloc.txt)
- libandroid-shmem 0.7. [Source and Termux build recipe](https://github.com/termux/termux-packages/tree/18e1ade601f424b7b2690607c50f5ca1fc6de0de/packages/libandroid-shmem) · [License notice](licenses/libandroid-shmem.txt)
