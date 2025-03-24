<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper">
      <div class="content container-fluid">
        <div class="page-header">
          <div class="page-title">
            <h6>Monday, 21 August 2023</h6>
            <h4>Good Morning, Anderson</h4>
          </div>
        </div>
        <usercount></usercount>
        <div class="row">
          <index-member></index-member>
          <index-group></index-group>
        </div>
        <div class="row">
          <index-report></index-report>
          <index-invite></index-invite>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {};
  },
};
</script>
