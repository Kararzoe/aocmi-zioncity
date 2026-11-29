<template>
  <div>
    <div class="scroll-progress" aria-hidden="true" />
    <AnnouncementBanner />
    <TheNavbar />
    <main>
      <slot />
    </main>
    <TheFooter />
    <BackToTop />
    <ToastContainer />
    <InstallBanner />
    <FloatingButtons />
    <GlobalAudioPlayer />
  </div>
</template>
