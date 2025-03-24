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
                    :data-source="data"
                    :row-selection="{}"
                  >
                    <template #bodyCell="{ column, record }">
                      <template v-if="column.key === 'Name'">
                        <h2 class="table-avatar">
                          <a href="javascript:;" class="avatar avatar-sm me-2"
                            ><img
                              class="avatar-img rounded-circle"
                              :src="require(`@/assets/admin_img/profiles/${record.Image}`)"
                              alt="User Image"
                          /></a>
                          <a href="javascript:;">{{ record.Name }} </a>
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
                              <i class="bx bx-trash"></i>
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
  <call-model></call-model>
</template>
<script>
const columns = [
  {
    title: "Name",
    dataIndex: "Name",
    key: "Name",
    sorter: {
      compare: (a, b) => {
        a = a.Name.toLowerCase();
        b = b.Name.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Total Incoming all",
    dataIndex: "TotalIncomingall",
    sorter: true,
  },
  {
    title: "Total Outgoing Call",
    dataIndex: "TotalOutgoingCall",
    sorter: {
      compare: (a, b) => {
        a = a.TotalOutgoingCall.toLowerCase();
        b = b.TotalOutgoingCall.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Total Missed Call",
    dataIndex: "TotalMissedCall",
    sorter: {
      compare: (a, b) => {
        a = a.TotalMissedCall.toLowerCase();
        b = b.TotalMissedCall.toLowerCase();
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
    Name: "Alexander Manuel",
    TotalIncomingall: "40",
    TotalOutgoingCall: "60",
    TotalMissedCall: "30",
  },
  {
    FIELD1: "",
    Image: "avatar-1.jpg",
    Name: "Elizabeth Sosa",
    TotalIncomingall: "30",
    TotalOutgoingCall: "20",
    TotalMissedCall: "40",
  },
  {
    FIELD1: "",
    Image: "avatar-2.jpg",
    Name: "Mark Villiams",
    TotalIncomingall: "15",
    TotalOutgoingCall: "65",
    TotalMissedCall: "35",
  },
  {
    FIELD1: "",
    Image: "avatar-4.jpg",
    Name: "Michael Howard",
    TotalIncomingall: "10",
    TotalOutgoingCall: "60",
    TotalMissedCall: "20",
  },
  {
    FIELD1: "",
    Image: "avatar-06.jpg",
    Name: "Horace Keene",
    TotalIncomingall: "40",
    TotalOutgoingCall: "10",
    TotalMissedCall: "30",
  },
  {
    FIELD1: "",
    Image: "avatar-3.jpg",
    Name: "Hollis Tran",
    TotalIncomingall: "20",
    TotalOutgoingCall: "30",
    TotalMissedCall: "35",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    Name: "James Albert",
    TotalIncomingall: "50",
    TotalOutgoingCall: "30",
    TotalMissedCall: "25",
  },
  {
    FIELD1: "",
    Image: "avatar-7.jpg",
    Name: "Debra Jones",
    TotalIncomingall: "40",
    TotalOutgoingCall: "60",
    TotalMissedCall: "30",
  },
  {
    FIELD1: "",
    Image: "avatar-8.jpg",
    Name: "Dina Brown",
    TotalIncomingall: "15",
    TotalOutgoingCall: "55",
    TotalMissedCall: "75",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    Name: "Richard Ohare",
    TotalIncomingall: "40",
    TotalOutgoingCall: "60",
    TotalMissedCall: "30",
  },
];
export default {
  data() {
    return {
      title: "Call Logs",
      text: "38",
      text1: "Import",
      columns,
      data,
    };
  },
};
</script>
