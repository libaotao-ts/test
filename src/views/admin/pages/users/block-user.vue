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
                      <template v-else-if="column.key === 'Status'">
                        <div class="blocked-group">
                          <a href="javascript:;" class="btn blocked-btn">{{
                            record.Status
                          }}</a>
                        </div>
                      </template>
                      <template v-else-if="column.key === 'action'">
                        <div class="text-end">
                          <div class="dropdown dropdown-action table-dropdown">
                            <a
                              href="javascript:;"
                              class="btn-action-icon"
                              data-bs-toggle="dropdown"
                              aria-expanded="false"
                              ><i class="bx bx-dots-vertical-rounded"></i
                            ></a>
                            <div class="dropdown-menu dropdown-menu-end">
                              <ul>
                                <li>
                                  <a class="dropdown-item" href="javascript:void(0);"
                                    ><i class="bx bx-block me-2"></i>Unblock User</a
                                  >
                                </li>
                              </ul>
                            </div>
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
    title: "Block Date",
    dataIndex: "BlockDate",
    sorter: {
      compare: (a, b) => {
        a = a.BlockDate.toLowerCase();
        b = b.BlockDate.toLowerCase();
        return a > b ? -1 : b > a ? 1 : 0;
      },
    },
  },
  {
    title: "Country",
    dataIndex: "Country",
    sorter: {
      compare: (a, b) => {
        a = a.Country.toLowerCase();
        b = b.Country.toLowerCase();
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
    Image: "avatar-4.jpg",
    Name: "Alexander Manuel",
    PhoneNumber: "+91 9988776655",
    EmailAddress: "alexander@example.com",
    BlockDate: "25 Jul 2023, 01.00 PM",
    Country: "USA",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-1.jpg",
    Name: "Elizabeth Sosa",
    PhoneNumber: "+1-518-555-0119",
    EmailAddress: "elizabeth@example.com",
    BlockDate: "22 Jul 2023, 04.00 PM",
    Country: "IND",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-2.jpg",
    Name: "Mark Villiams",
    PhoneNumber: "+1-518-555-0160",
    EmailAddress: "mark@example.com",
    BlockDate: "18 Jul 2023, 07.00 PM",
    Country: "IND",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-4.jpg",
    Name: "Michael Howard",
    PhoneNumber: "+1-602-555-0171",
    EmailAddress: "michael@example.com",
    BlockDate: "13 Jul 2023, 02.00 PM",
    Country: "USA",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-06.jpg",
    Name: "Horace Keene",
    PhoneNumber: "+1-518-555-0119",
    EmailAddress: "horace@example.com",
    BlockDate: "10 Jul 2023, 09.00 PM",
    Country: "IND",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-3.jpg",
    Name: "Hollis Tran",
    PhoneNumber: "+1-518-555-0161",
    EmailAddress: "hollis@example.com",
    BlockDate: "08 Jul 2023, 11.00 PM",
    Country: "IND",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    Name: "James Albert",
    PhoneNumber: "+1-518-555-0167",
    EmailAddress: "james@example.com",
    BlockDate: "05 Jul 2023, 12.00 AM",
    Country: "USA",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-7.jpg",
    Name: "Debra Jones",
    PhoneNumber: "+1-602-555-0158",
    EmailAddress: "debra@example.com",
    BlockDate: "02 Jul 2023, 10.30 AM",
    Country: "IND",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-8.jpg",
    Name: "Dina Brown",
    PhoneNumber: "+1-602-555-0149",
    EmailAddress: "dina@example.com",
    BlockDate: "30 Jun 2023, 09.37 AM",
    Country: "IND",
    Status: "Blocked",
    Action: "",
  },
  {
    FIELD1: "",
    Image: "avatar-5.jpg",
    Name: "Richard Ohare",
    PhoneNumber: "+1-602-555-0149",
    EmailAddress: "richard@example.com",
    BlockDate: "24 Jun 2023, 11.54 AM",
    Country: "USA",
    Status: "Blocked",
    Action: "",
  },
];
export default {
  data() {
    return {
      title: "Block Users",
      text: "150",
      text1: "Import",
      columns,
      data,
    };
  },
};
</script>
