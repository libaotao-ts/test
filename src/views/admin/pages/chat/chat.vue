<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper">
      <div class="content container-fluid">
        <userbreadcrumb :title="title" :text="text" :text1="text1" />
        <div class="row">
          <div class="col-md-12 d-flex">
            <!-- Recent Orders -->
            <div class="card card-table flex-fill">
              <div class="card-body">
                <table-top></table-top>
                <div class="table-responsive">
                  <a-table
                    class="table datanew table-hover table-center mb-0"
                    :columns="columns"
                    :data-source="data" :row-selection="{}"
                  >
                    <template #bodyCell="{ column, record }">
                      
                      <template v-if="column.key === 'From'">
                        <h2 class="table-avatar">
                          <a href="javascript:;" class="avatar avatar-sm me-2"
                            ><img
                              class="avatar-img rounded-circle"
                              :src="require(`@/assets/admin_img/profiles/${record.Image}`)"
                              alt="User Image"
                          /></a>
                          <a href="javascript:;">{{ record.From }} </a>
                        </h2>
                      </template>
                      <template v-else-if="column.key === 'To'">
                        <h2 class="table-avatar">
                          <a href="javascript:;" class="avatar avatar-sm me-2"
                            ><img
                              class="avatar-img rounded-circle"
                              :src="
                                require(`@/assets/admin_img/profiles/${record.ReportImage}`)
                              "
                              alt="User Image"
                          /></a>
                          <a href="javascript:;">{{ record.To }} </a>
                        </h2>
                      </template>
                      <template v-else-if="column.key === 'action'">
                        <div class="text-end">
                          <div class="actions">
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
  <chat-model></chat-model>
</template>
<script>
const columns = [
  {
    title: "From",
    dataIndex: "From",
    key: "From",
    sorter: {
      compare: (a, b) => {
        a = a.From.toLowerCase();
        b = b.From.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "To",
    dataIndex: "To",
    key: "To",
    sorter: true,
  },
  {
    title: "Total Chat Count",
    dataIndex: "TotalChatCount",
    key: "TotalChatCount",
    sorter: {
      compare: (a, b) => {
        a = a.TotalChatCount.toLowerCase();
        b = b.TotalChatCount.toLowerCase();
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
    Image: "avatar-4.jpg",
    From: "Alexander Manuel",
    To: "Charles Sellars",
    TotalChatCount: "30",
    ReportImage: "avatar-02.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-1.jpg",
    From: "Elizabeth Sosa",
    To: "Richard Ohare",
    TotalChatCount: "20",
    ReportImage: "avatar-08.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-2.jpg",
    From: "Mark Villiams",
    To: "Judy Mercer",
    TotalChatCount: "35",
    ReportImage: "avatar-1.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-4.jpg",
    From: "Michael Howard",
    To: "Anthony Garcia",
    TotalChatCount: "50",
    ReportImage: "avatar-04.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-06.jpg",
    From: "Horace Keene",
    To: "Gilbert Humphrey",
    TotalChatCount: "35",
    ReportImage: "avatar-9.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-3.jpg",
    From: "Hollis Tran",
    To: "Chasity Williams",
    TotalChatCount: "55",
    ReportImage: "avatar-5.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    From: "James Albert",
    To: "Harry Newton",
    TotalChatCount: "45",
    ReportImage: "avatar-4.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-7.jpg",
    From: "Debra Jones",
    To: "John Gonzalez",
    TotalChatCount: "30",
    ReportImage: "avatar-03.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-8.jpg",
    From: "Dina Brown",
    To: "Pearl Dewitt",
    TotalChatCount: "80",
    ReportImage: "avatar-11.jpg",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    From: "Richard Ohare",
    To: "Christopher Hurt",
    TotalChatCount: "10",
    ReportImage: "avatar-14.jpg",
  },
];
export default {
  data() {
    return {
      title: "Chat",
      text: "120",
      text1: "Import",
      columns,
      data,
    };
  },
};
</script>
