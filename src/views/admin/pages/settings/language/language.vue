<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper">
      <div class="content container-fluid">
        <breadcrumb :title="title" :text="text" />
        <div class="row">
          <div class="col-md-12 d-flex">
            <!-- Recent Orders -->
            <div class="card card-table flex-fill">
              <div class="card-body">
                <lantable-top></lantable-top>
                <div class="table-responsive">
                  <a-table
                    class="table datanew table-hover table-center mb-0"
                    :columns="columns"
                    :data-source="data" :row-selection="{}"
                  >
                    <template #bodyCell="{ column, record }">
                      
                      <template v-if="column.key === 'Language'">
                        <h2 class="table-avatar language-avatar">
                          <a href="javascript:;" class="avatar me-2"
                            ><img
                              class="avatar-img rounded-circle"
                              :src="require(`@/assets/admin_img/flag/${record.Image}`)"
                              alt="User Image"
                          /></a>
                          <a href="javascript:;">{{ record.Language }} </a>
                        </h2>
                      </template>

                      <template v-else-if="column.key === 'RTL'">
                        <div class="active-switch">
                          <label class="switch">
                            <input type="checkbox" checked />
                            <span class="sliders round"></span>
                          </label>
                        </div>
                      </template>

                      <template v-else-if="column.key === 'Progress'">
                        <div class="track-statistics mb-0">
                          <div class="progress mb-0">
                            <div
                              :class="record.Class"
                              role="progressbar"
                              :style="record.Style"
                              :aria-valuenow="record.point"
                              aria-valuemin="0"
                              aria-valuemax="100"
                            ></div>
                          </div>
                          <div class="statistic-head">
                            <p>{{ record.Progress }}</p>
                          </div>
                        </div>
                      </template>
                      <template v-else-if="column.key === 'Status'">
                        <a class="table-active bg-success" href="javascript:void(0);">
                          <span>Active</span>
                        </a>
                      </template>
                      <template v-else-if="column.key === 'action'">
                        <div class="text-end">
                          <div class="action-web-list">
                            <ul>
                              <li>
                                <a href="javascript:;" class="action-download"
                                  ><i class="bx bx-download"></i
                                ></a>
                              </li>
                              <li>
                                <router-link to="/admin-template/language-translate">Web</router-link>
                              </li>
                              <li><router-link to="/admin-template/language-app">App</router-link></li>
                              <li>
                                <router-link to="/admin-template/language-admin">Admin</router-link>
                              </li>
                              <li>
                                <a
                                  href="javascript:;"
                                  class="action-trash"
                                  data-bs-toggle="modal"
                                  data-bs-target="#delete-user"
                                  ><i class="bx bx-trash"></i
                                ></a>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </template>
                    </template>
                  </a-table>
                </div>
              </div>
            </div>
            <!-- /Recent Orders -->
          </div>
        </div>
      </div>
    </div>
  </div>
  <language-translate-model></language-translate-model>
</template>
<script>
const columns = [
  {
    title: "#",
    key: "box",
    sorter: true,
  },
  {
    title: "Language",
    dataIndex: "Language",
    key: "Language",
    sorter: {
      compare: (a, b) => {
        a = a.Language.toLowerCase();
        b = b.Language.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Code",
    dataIndex: "Code",
    sorter: {
      compare: (a, b) => {
        a = a.Code.toLowerCase();
        b = b.Code.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "RTL",
    dataIndex: "RTL",
    key: "RTL",
    sorter: {
      compare: (a, b) => {
        a = a.RTL.toLowerCase();
        b = b.RTL.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Total",
    dataIndex: "Total",
    sorter: {
      compare: (a, b) => {
        a = a.Total.toLowerCase();
        b = b.Total.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Done",
    dataIndex: "Done",
    sorter: {
      compare: (a, b) => {
        a = a.Done.toLowerCase();
        b = b.Done.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Progress",
    dataIndex: "Progress",
    key: "Progress",
    sorter: {
      compare: (a, b) => {
        a = a.Progress.toLowerCase();
        b = b.Progress.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Status",
    dataIndex: "Status",
    key: "Status",
    sorter: {
      compare: (a, b) => {
        a = a.Status.toLowerCase();
        b = b.Status.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },

  {
    title: "Action",
    key: "action",
    class: "text-end",
  },
];
const data = [
  {
    FIELD1: "",
    Language: "English",
    Code: "en",
    Image: "flag-01.png",
    RTL: "",
    Total: "3456",
    Style: "width: 80%",
    Point: "80",
    Done: "3456",
    Progress: "80 %",
    Status: "Active",
    Action: "Web",
    Class: "progress-bar bg-info progress-bar",
  },
  {
    FIELD1: "",
    Language: "Arabic",
    Code: "ar",
    Image: "flag-02.png",
    RTL: "",
    Total: "3456",
    Style: "width: 50%",
    Point: "50",
    Done: "3456",
    Progress: "50 %",
    Status: "Active",
    Action: "Web",
    Class: "progress-bar bg-success progress-bar",
  },
  {
    FIELD1: "",
    Language: "Chinese",
    Code: "zh",
    Image: "flag-03.png",
    RTL: "",
    Total: "3456",
    Style: "width: 60%",
    Point: "60",
    Done: "3456",
    Progress: "60 %",
    Status: "Active",
    Action: "Web",
    Class: "progress-bar bg-warning progress-bar",
  },
  {
    FIELD1: "",
    Language: "Hindi",
    Code: "hi",
    Image: "flag-04.png",
    RTL: "",
    Total: "3456",
    Style: "width: 90%",
    Point: "90",
    Done: "3456",
    Progress: "90 %",
    Status: "Active",
    Action: "Web",
    Class: "progress-bar bg-info progress-bar",
  },
];
export default {
  data() {
    return {
      title: "Language",
      text: "Add Translation",
      columns,
      data,
    };
  },
};
</script>
