<template>
  <div class="col-md-6 col-sm-6">
    <div class="card">
      <div class="card-header">
        <div class="row align-items-center">
          <div class="col">
            <h5 class="card-title">Recent Joined Members</h5>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-stripped table-hover">
            <thead class="thead-light">
              <tr>
                <th>Name</th>
                <th>Reg Date</th>
                <th>Login Time</th>
                <th>Country</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in Indexmember" :key="record.id">
                <td>
                  <h2 class="table-avatar">
                    <a href="javascript:;"
                      ><img
                        class="avatar avatar-sm me-2 avatar-img rounded-circle"
                        :src="require(`@/assets/admin_img/profiles/${record.Image}`)"
                        alt="User Image"
                      />{{ record.Name }}</a
                    >
                  </h2>
                </td>
                <td>{{ record.RegDate }}</td>
                <td>{{ record.LoginTime }}</td>
                <td>{{ record.Country }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Indexmember from "@/assets/json/admin/indexmember.json";
export default {
  data() {
    return {
      Indexmember: Indexmember,
    };
  },
};
</script>
