<template>
  <div class="smile-foot emoj-action-foot" @click="toggleEmojGroupList">
    <a href="javascript:;" class="action-circle"><i class="bx bx-smile"></i></a>
    <div
      class="emoj-group-list-foot down-emoji-circle"
      :style="{ display: emojGroupListVisible ? 'block' : 'none' }"
    >
      <ul>
        <li>
          <a href="javascript:;"
            ><img src="@/assets/img/icon/emoj-icon-01.svg" alt="Icon"
          /></a>
        </li>
        <li>
          <a href="javascript:;"
            ><img src="@/assets/img/icon/emoj-icon-02.svg" alt="Icon"
          /></a>
        </li>
        <li>
          <a href="javascript:;"
            ><img src="@/assets/img/icon/emoj-icon-03.svg" alt="Icon"
          /></a>
        </li>
        <li>
          <a href="javascript:;"
            ><img src="@/assets/img/icon/emoj-icon-04.svg" alt="Icon"
          /></a>
        </li>
        <li>
          <a href="javascript:;"
            ><img src="@/assets/img/icon/emoj-icon-05.svg" alt="Icon"
          /></a>
        </li>
        <li class="add-emoj">
          <a href="javascript:;"><i class="feather-plus"></i></a>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      emojGroupListVisible: false,
    };
  },
  methods: {
    toggleEmojGroupList() {
      this.emojGroupListVisible = !this.emojGroupListVisible;
    },
  },
};
</script>
