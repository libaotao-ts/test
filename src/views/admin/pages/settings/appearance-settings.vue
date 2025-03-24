<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <settingsbreadcrumb :title="title" />
        <div class="appearance-settings-wrapper">
          <div class="row">
            <div class="col-12">
              <div class="appear-set">
                <div class="row">
                  <div class="col-md-3 col-sm-6 col-12">
                    <h6>Interface Theme</h6>
                    <p>Select or customize your UI theme</p>
                  </div>
                  <div
                    class="col-md-3 col-sm-6 col-12"
                    v-for="(theme, index) in themes"
                    :key="index"
                  >
                    <div
                      class="theme-image"
                      :class="{ active: theme.isActive }"
                      @click="toggleActiveTheme(index)"
                    >
                      <div class="theme-image-set">
                        <img
                          :src="require(`@/assets/admin_img/${theme.imageSrc}`)"
                          :alt="theme.name"
                        />
                        <h6>{{ theme.name }}</h6>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-lg-12">
                  <div class="form-group-set">
                    <div class="row">
                      <div class="col-lg-4 col-sm-6">
                        <h6>Accent Color</h6>
                        <p>Choose accent colour of website</p>
                      </div>
                      <div class="col-lg-8 col-sm-12">
                        <div class="themecolor">
                          <ul>
                            <li v-for="(color, index) in themeColors" :key="index">
                              <span
                                :class="generateClass(color)"
                                @click="setActiveColor(index)"
                              ></span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-lg-12">
                  <div class="form-group-set">
                    <div class="row align-items-center">
                      <div class="col-lg-4 col-sm-6">
                        <h6>Sidebar Size</h6>
                        <p>Select size of the sidebar to display</p>
                      </div>
                      <div class="col-lg-8 col-sm-12">
                        <div class="drop-eng customize-select">
                          <vue-select
                            :options="SizePx"
                            id="sizepx"
                            placeholder="Small - 250 px"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-lg-12">
                  <div class="form-group-set mb-0">
                    <div class="row">
                      <div class="col-lg-4 col-sm-6">
                        <h6>Font Family</h6>
                        <p>Select font family of website</p>
                      </div>
                      <div class="col-lg-8 col-sm-12">
                        <div class="drop-eng customize-select">
                          <vue-select
                            :options="Interpx"
                            id="interpx"
                            placeholder="Inter"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="acc-submit wrapp-set-system appearance-settings w-100">
          <a href="javascript:;" class="btn btn-secondary">Cancel</a>
          <a href="javascript:;" class="btn btn-primary">Save Changes</a>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      title: "Appearance Setting",
      SizePx: ["Small - 250 px", "Large - 370 px"],
      Interpx: ["Inter", "Avenir", "Lato"],
      themes: [
        { name: "Light", imageSrc: "light-theme.jpg", isActive: true },
        { name: "Dark", imageSrc: "dark-theme.jpg", isActive: false },
        {
          name: "Automatic",
          imageSrc: "automatic-theme.jpg",
          isActive: false,
        },
      ],
      themeColors: [
        { name: "themecolorset defaultcolor", isActive: true },
        { name: "themecolorset theme-greens", isActive: false },
        { name: "themecolorset theme-yellow", isActive: false },
        { name: "themecolorset theme-pink", isActive: false },
        { name: "themecolorset theme-viloets", isActive: false },
        { name: "themecolorset theme-orange", isActive: false },
        { name: "themecolorset theme-blue", isActive: false },
        { name: "themecolorset theme-dark-green", isActive: false },
        { name: "themecolorset theme-skyblue", isActive: false },
        { name: "themecolorset theme-gradient", isActive: false },
        { name: "themecolorset theme-purple", isActive: false },
        { name: "themecolorset theme-light-blue", isActive: false },
      ],
    };
  },
  methods: {
    toggleActiveTheme(index) {
      // Loop through themes and toggle the active state
      this.themes.forEach((theme, i) => {
        theme.isActive = i === index;
      });
    },
    setActiveColor(index) {
      // Reset isActive for all themeColors
      this.themeColors.forEach((color, i) => {
        color.isActive = i === index;
      });

      // Set the activeTheme to the name of the clicked color
      this.activeTheme = this.themeColors[index].name;
    },
    generateClass(color) {
      return color.name + (color.isActive ? " active" : "");
    },
  },
};
</script>
