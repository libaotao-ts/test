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

                      <template v-else-if="column.key === 'ReportedBy'">
                        <h2 class="table-avatar">
                          <a href="javascript:;" class="avatar avatar-sm me-2"
                            ><img
                              class="avatar-img rounded-circle"
                              :src="
                                require(`@/assets/admin_img/profiles/${record.ReportImage}`)
                              "
                              alt="User Image"
                          /></a>
                          <a href="javascript:;">{{ record.ReportedBy }} </a>
                        </h2>
                      </template>
                      <template v-else-if="column.key === 'ReportDetails'">
                        <div class="actions">
                          <a
                            href="javascript:;"
                            class="btn btn-sm bg-gray-light"
                            data-bs-toggle="modal"
                            data-bs-target="#report-reason"
                          >
                            <i class="bx bx-file"></i>
                          </a>
                        </div>
                      </template>
                      <template v-else-if="column.key === 'action'">
                        <div class="text-end">
                          <div class="actions">
                            <a href="javascript:;" class="btn btn-sm bg-success-light me-2">
                              <i class="bx bx-check"></i>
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
  <report-user-model></report-user-model>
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
    title: "Phone Number",
    dataIndex: "PhoneNumber",
    sorter: {
      compare: (a, b) => {
        a = a.PhoneNumber.toLowerCase();
        b = b.PhoneNumber.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Email Address",
    dataIndex: "EmailAddress",
    sorter: {
      compare: (a, b) => {
        a = a.EmailAddress.toLowerCase();
        b = b.EmailAddress.toLowerCase();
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
    title: "Reported By",
    dataIndex: "ReportedBy",
    key: "ReportedBy",
    sorter: true,
  },
  {
    title: "Report Details",
    dataIndex: "ReportDetails",
    key: "ReportDetails",
    sorter: true,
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
    PhoneNumber: "+91 9988776655",
    EmailAddress: "alexander@example.com",
    ReportDate: "25 Jul 2023, 01.00 PM",
    ReportedBy: "Charles Sellars",
    ReportImage: "avatar-02.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-1.jpg",
    Name: "Elizabeth Sosa",
    PhoneNumber: "+1-518-555-0119",
    EmailAddress: "elizabeth@example.com",
    ReportDate: "22 Jul 2023, 04.00 PM",
    ReportedBy: "Richard Ohare",
    ReportImage: "avatar-08.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-2.jpg",
    Name: "Mark Villiams",
    PhoneNumber: "+1-518-555-0160",
    EmailAddress: "mark@example.com",
    ReportDate: "18 Jul 2023, 07.00 PM",
    ReportedBy: "Judy Mercer",
    ReportImage: "avatar-1.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-4.jpg",
    Name: "Michael Howard",
    PhoneNumber: "+1-602-555-0171",
    EmailAddress: "michael@example.com",
    ReportDate: "13 Jul 2023, 02.00 PM",
    ReportedBy: "Anthony Garcia",
    ReportImage: "avatar-04.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-06.jpg",
    Name: "Horace Keene",
    PhoneNumber: "+1-518-555-0119",
    EmailAddress: "horace@example.com",
    ReportDate: "10 Jul 2023, 09.00 PM",
    ReportedBy: "Gilbert Humphrey",
    ReportImage: "avatar-9.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-3.jpg",
    Name: "Hollis Tran",
    PhoneNumber: "+1-518-555-0161",
    EmailAddress: "hollis@example.com",
    ReportDate: "08 Jul 2023, 11.00 PM",
    ReportedBy: "Chasity Williams",
    ReportImage: "avatar-5.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    Name: "James Albert",
    PhoneNumber: "+1-518-555-0167",
    EmailAddress: "james@example.com",
    ReportDate: "05 Jul 2023, 12.00 AM",
    ReportedBy: "Harry Newton",
    ReportImage: "avatar-4.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-7.jpg",
    Name: "Debra Jones",
    PhoneNumber: "+1-602-555-0158",
    EmailAddress: "debra@example.com",
    ReportDate: "02 Jul 2023, 10.30 AM",
    ReportedBy: "John Gonzalez",
    ReportImage: "avatar-03.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-8.jpg",
    Name: "Dina Brown",
    PhoneNumber: "+1-602-555-0149",
    EmailAddress: "dina@example.com",
    ReportDate: "30 Jun 2023, 09.37 AM",
    ReportedBy: "Pearl Dewitt",
    ReportImage: "avatar-11.jpg",
    ReportedDetails: "",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    Name: "Richard Ohare",
    PhoneNumber: "+1-602-555-0149",
    EmailAddress: "richard@example.com",
    ReportDate: "24 Jun 2023, 11.54 AM",
    ReportedBy: "Christopher Hurt",
    ReportImage: "avatar-14.jpg",
    ReportedDetails: "",
    Action: "",
  },
];
export default {
  data() {
    return {
      title: "Report Users",
      text: "150",
      text1: "Import",
      columns,
      data,
    };
  },
};
</script>
