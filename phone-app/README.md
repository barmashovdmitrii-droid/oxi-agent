# Oxi for Android

Oxi (`chat.oxi.phone`) requires Android 8.0+ and ARM64. The app uses separate storage, a signing certificate and its own ChatGPT sign-in. It does not import other apps' accounts or messages.

1. Check [GitHub Releases](https://github.com/barmashovdmitrii-droid/oxi-agent/releases) for a signed `Oxi-Android-<version>.apk` and its matching `.sha256` file. If either file is absent, wait for the Android release. Source archives and speech model downloads are not APKs.
2. Verify the APK checksum before installing. On first launch, use a stable connection for the additional components. If setup is interrupted, reconnect and retry in the app.
3. Sign in to ChatGPT on the device. Personal text chat does not require Telegram, contacts, microphone, control of the screen or access to all files. Grant permissions only for features you choose.

To continue a website example, share the text or its downloaded TXT with **Окси: просмотреть текст**. Review it first. Cancelling leaves the example unsent. Inserting it in the chat does not send it: review the draft and press **Отправить** when ready.

This directory holds bundled native components and their notices. The Android interface is distributed separately from this public runtime. The experiment in [mobile/android](../mobile/android/README.md) is not the distributed app.

## Bundled native libraries

The ARM64 native libraries match these Termux packages. The pinned recipes
specify the corresponding source versions, patches, and build instructions.

- PRoot 5.1.107.104. [Source and Termux build recipe](https://github.com/termux/termux-packages/tree/db2fe1d0b7ab2678496502de144a9bed7c628f5c/packages/proot) · [License notice](licenses/proot.txt)
- libtalloc 2.5.0. [Source and Termux build recipe](https://github.com/termux/termux-packages/tree/bddd9721910e56bc36412a764b4b4f7bbdbb1eb1/packages/libtalloc) · [GPLv3 text](licenses/libtalloc.txt)
- libandroid-shmem 0.7. [Source and Termux build recipe](https://github.com/termux/termux-packages/tree/18e1ade601f424b7b2690607c50f5ca1fc6de0de/packages/libandroid-shmem) · [License notice](licenses/libandroid-shmem.txt)
