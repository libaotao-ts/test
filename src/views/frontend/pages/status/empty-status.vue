<template>
  <div class="main-wrapper">
    <div class="content main_content">
      <side-menu></side-menu>

      <empty-status-sidebar></empty-status-sidebar>

      <!-- Chat -->
      <div
        class="chat status-empty-group d-flex align-items-center justify-content-center"
      >
        <div class="status-message-box text-center">
          <img src="@/assets/img/icon/load-status.svg" alt="Icon" />
          <p>Click on a contact to view their status updates</p>
        </div>
      </div>
      <!-- /Chat -->
    </div>
  </div>

  <status-modal></status-modal>
</template>
