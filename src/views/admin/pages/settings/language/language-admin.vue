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
            <div class="card card-table translate-table flex-fill">
              <div class="card-body">
                <div class="table-top">
                  <div class="wordset">
                    <ul>
                      <li>
                        <router-link to="/admin-template/language" class="refine-filter back-transaction"
                          ><span><i class="bx bx-arrow-back me-1"></i></span>Back to
                          Translations
                        </router-link>
                      </li>
                      <li>
                        <div class="language-blk">
                          <h2 class="table-avatar language-avatar">
                            <router-link
                              to="/admin-template/language-translate"
                              data-bs-toggle="modal"
                              data-bs-target="#translate-language"
                              ><img
                                class="avatar-img rounded-circle me-2"
                                src="@/assets/admin_img/flag/flag-01.png"
                                alt="User Image"
                              />English</router-link
                            >
                          </h2>
                        </div>
                      </li>
                    </ul>
                  </div>
                  <div class="layout-blk">
                    <ul>
                      <li>
                        <a
                          class="layout-ltr"
                          href="javascript:;"
                          :class="{ active: !isRtl }"
                          @click="setTableDirection(false)"
                        >
                          LTR
                        </a>
                      </li>
                      <li>
                        <a
                          class="layout-rtl"
                          href="javascript:;"
                          :class="{ active: isRtl }"
                          @click="setTableDirection(true)"
                        >
                          RTL
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="table-responsive table-ltr-rtl">
                  <a-table
                    :columns="columns"
                    :data-source="data"
                    :class="{ 'table-direction': isRtl }" :row-selection="{}"
                    class="table-ltr-rtl table datanew table-hover table-center mb-0"
                  >
                    <template #bodyCell="{ column, record }">
                      
                      <template v-if="column.key === 'File'">
                        <div class="file-language">
                          <a href="javascript:;">{{ record.File }}</a>
                        </div>
                      </template>
                      <template v-else-if="column.key === 'Total'">
                        <td>{{ record.Total }}</td>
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
                      <template v-else-if="column.key === 'action'">
                        <div class="text-end">
                          <div class="actions">
                            <a
                              href="javascript:;"
                              class="btn btn-sm bg-gray-light me-2"
                              data-bs-toggle="modal"
                              data-bs-target="#edit-transaction"
                            >
                              <i class="bx bx-pencil"></i>
                            </a>
                            <a
                              href="javascript:;"
                              class="btn btn-sm bg-danger-light"
                              data-bs-toggle="modal"
                              data-bs-target="#delete-user"
                            >
                              <i class="bx bx-x"></i>
                            </a>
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
    title: "Medium",
    dataIndex: "Medium",
    key: "Medium",
    sorter: {
      compare: (a, b) => {
        a = a.Medium.toLowerCase();
        b = b.Medium.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "File",
    dataIndex: "File",
    Key: "File",
    sorter: {
      compare: (a, b) => {
        a = a.File.toLowerCase();
        b = b.File.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Total  ",
    dataIndex: "Total  ",
    key: "Total",
    sorter: {
      compare: (a, b) => {
        a = a.Total.toLowerCase();
        b = b.Total.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Complete",
    dataIndex: "Complete",
    sorter: {
      compare: (a, b) => {
        a = a.Complete.toLowerCase();
        b = b.Complete.toLowerCase();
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
    title: "Action",
    key: "action",
    class: "text-end",
  },
];
const data = [
  {
    FIELD1: "",
    Medium: "Admin",
    File: "Group",
    Total: "3456",
    Style: "width: 80%",
    Point: "80",
    Complete: "3456",
    Progress: "80 %",
    Status: "Active",
    Action: "",
    Class: "progress-bar bg-info progress-bar",
  },
  {
    FIELD1: "",
    Medium: "Admin",
    File: "Chat ",
    Total: "3456",
    Style: "width: 50%",
    Point: "50",
    Complete: "3456",
    Progress: "50 %",
    Status: "Active",
    Action: "",
    Class: "progress-bar bg-success progress-bar",
  },
  {
    FIELD1: "",
    Medium: "Admin",
    File: "Status",
    Total: "3456",
    Style: "width: 60%",
    Point: "60",
    Complete: "3456",
    Progress: "60 %",
    Status: "Active",
    Action: "",
    Class: "progress-bar bg-warning progress-bar",
  },
  {
    FIELD1: "",
    Medium: "Admin",
    File: "Setting",
    Total: "3456",
    Style: "width: 90%",
    Point: "90",
    Complete: "3456",
    Progress: "90 %",
    Status: "Active",
    Action: "",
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
      isRtl: false,
    };
  },
  methods: {
    setTableDirection(isRtl) {
      this.isRtl = isRtl;
    },
  },
};
</script>
