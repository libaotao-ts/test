<template>
  <div class="right-sidebar-head share-media">
    <div class="share-media-blk">
      <h5>Shared Media</h5>
      <a href="javascript:;">View All</a>
    </div>
    <div class="about-media-tabs">
      <nav>
        <div class="nav nav-tabs" id="nav-tab">
          <a
            class="nav-item nav-link active"
            id="nav-home-tab"
            data-bs-toggle="tab"
            href="#info"
            >Photos</a
          >
          <a
            class="nav-item nav-link"
            id="nav-profile-tab1"
            data-bs-toggle="tab"
            href="#Participants"
            >Videos</a
          >
          <a
            class="nav-item nav-link"
            id="nav-profile-tab2"
            data-bs-toggle="tab"
            href="#media"
            >File</a
          >
          <a
            class="nav-item nav-link"
            id="nav-profile-tab3"
            data-bs-toggle="tab"
            href="#link"
            >Link</a
          >
        </div>
      </nav>
      <div class="tab-content pt-0" id="nav-tabContent">
        <div class="tab-pane fade show active" id="info">
          <group-right-image></group-right-image>
        </div>
        <div class="tab-pane fade" id="Participants">
          <group-right-video></group-right-video>
        </div>
        <div class="tab-pane fade" id="media">
          <div class="media-file">
            <div class="media-doc-blk">
              <span><i class="bx bxs-file-doc"></i></span>
              <div class="document-detail">
                <h6>Landing_page_V1.doc</h6>
                <ul>
                  <li>12 Mar 2023</li>
                  <li>246.3 KB</li>
                </ul>
              </div>
            </div>
            <div class="media-download">
              <a href="javascript:;"><i class="bx bx-download"></i></a>
            </div>
          </div>
          <div class="media-file">
            <div class="media-doc-blk">
              <span><i class="bx bxs-file-pdf"></i></span>
              <div class="document-detail">
                <h6>Design Guideless.pdf</h6>
                <ul>
                  <li>12 Mar 2023</li>
                  <li>246.3 KB</li>
                </ul>
              </div>
            </div>
            <div class="media-download">
              <a href="javascript:;"><i class="bx bx-download"></i></a>
            </div>
          </div>
          <div class="media-file">
            <div class="media-doc-blk">
              <span><i class="bx bxs-file"></i></span>
              <div class="document-detail">
                <h6>sample site.txt</h6>
                <ul>
                  <li>12 Mar 2023</li>
                  <li>246.3 KB</li>
                </ul>
              </div>
            </div>
            <div class="media-download">
              <a href="javascript:;"><i class="bx bx-download"></i></a>
            </div>
          </div>
        </div>
        <div class="tab-pane fade" id="link">
          <div class="media-link-grp">
            <div class="link-img">
              <a href="javascript:;"
                ><img src="@/assets/img/media-link-01.jpg" alt="Img"
              /></a>
            </div>
            <div class="media-link-detail">
              <h6><a href="javascript:;">Digital Marketing Guide</a></h6>
              <span
                ><a href="javascript:;"
                  >https://elements.envato.com/all-items/blog</a
                ></span
              >
            </div>
          </div>
          <div class="media-link-grp mb-0">
            <div class="link-img">
              <a href="javascript:;"
                ><img src="@/assets/img/media-link-02.jpg" alt="Img"
              /></a>
            </div>
            <div class="media-link-detail">
              <h6><a href="javascript:;">Blog Post</a></h6>
              <span
                ><a href="javascript:;"
                  >https://elements.envato.com/blog-post-TXQ5FB8</a
                ></span
              >
            </div>
          </div>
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
