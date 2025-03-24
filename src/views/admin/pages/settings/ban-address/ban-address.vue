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
                <settingtable-top></settingtable-top>
                <div class="table-responsive">
                  <a-table
                    class="table datanew table-hover table-center mb-0"
                    :columns="columns"
                    :data-source="data" :row-selection="{}"
                  >
                    <template #bodyCell="{ column }">
                      
                      <template v-if="column.key === 'action'">
                        <div class="text-end">
                          <div class="actions">
                            <a
                              href="javascript:;"
                              class="btn btn-sm bg-gray-light me-2"
                              data-bs-toggle="modal"
                              data-bs-target="#edit-ban-address"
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
  <ban-address-model></ban-address-model>
</template>
<script>
const columns = [
  {
    title: "IP Address",
    dataIndex: "IPAddress",
    sorter: {
      compare: (a, b) => {
        a = a.IPAddress.toLowerCase();
        b = b.IPAddress.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Report Date",
    dataIndex: "ReportDate",
    sorter: {
      compare: (a, b) => {
        a = a.ReportDate.toLowerCase();
        b = b.ReportDate.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: " Date",
    dataIndex: "Date",
    sorter: {
      compare: (a, b) => {
        a = a.Date.toLowerCase();
        b = b.Date.toLowerCase();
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
    IPAddress: "211.11.0.25",
    ReportDate: "You can get on-demand services in order to find a nearby service.",
    Action: "",
    Date: "25 Jul 2023",
  },
  {
    FIELD1: "",
    IPAddress: "211.11.0.19",
    ReportDate: "Extract pricing information at inventory levels.",
    Action: "",
    Date: "19 Jul 2023",
  },
  {
    FIELD1: "",
    IPAddress: "211.11.0.15",
    ReportDate: "Fetching data for competitors to gain competitive advantage.",
    Action: "",
    Date: "15 Jul 2023",
  },
  {
    FIELD1: "",
    IPAddress: "211.11.0.32",
    ReportDate: "Temporarily block to protect user accounts from internet fraudsters.",
    Action: "",
    Date: "22 Jul 2023",
  },
];
export default {
  data() {
    return {
      title: "Ban IP Address",
      text: "Add New Ban IP",
      columns,
      data,
    };
  },
};
</script>
