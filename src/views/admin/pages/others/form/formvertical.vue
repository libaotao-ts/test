<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>

    <!-- Page Wrapper -->
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <div class="page-header">
          <div class="page-title">
            <h4>Vertical Form</h4>
          </div>
        </div>
        <div class="row">
          <div class="col-md-6">
            <div class="card">
              <div class="card-header">
                <h4 class="card-title">Basic Form</h4>
              </div>
              <div class="card-body">
                <form action="#">
                  <div class="form-group">
                    <label class="vertical-form">First Name</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Last Name</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Email Address</label>
                    <input type="email" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Username</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Password</label>
                    <input type="password" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Repeat Password</label>
                    <input type="password" class="form-control" />
                  </div>
                  <div class="text-end">
                    <button type="submit" class="btn btn-primary">Submit</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="card">
              <div class="card-header">
                <h4 class="card-title">Address Form</h4>
              </div>
              <div class="card-body">
                <form action="#">
                  <div class="form-group">
                    <label class="vertical-form">Address Line 1</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Address Line 2</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">City</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">State</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Country</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="form-group">
                    <label class="vertical-form">Postal Code</label>
                    <input type="text" class="form-control" />
                  </div>
                  <div class="text-end">
                    <button type="submit" class="btn btn-primary">Submit</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-12">
            <div class="card select-pop">
              <div class="card-header">
                <h4 class="card-title">Two Column Vertical Form</h4>
              </div>
              <div class="card-body">
                <form action="#">
                  <h4 class="card-title">Personal Information</h4>
                  <div class="row">
                    <div class="col-md-6">
                      <div class="form-group">
                        <label class="vertical-form">First Name</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Last Name</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Blood Group</label>
                        <vue-select
                          :options="bloodgroup"
                          id="bloodgroup"
                          placeholder="Select"
                        />
                      </div>
                      <div class="form-group">
                        <label class="d-block">Gender:</label>
                        <div class="form-check form-check-inline">
                          <input
                            class="form-check-input"
                            type="radio"
                            name="gender"
                            id="gender_male"
                            value="option1"
                          />
                          <label class="form-check-label" for="gender_male">Male</label>
                        </div>
                        <div class="form-check form-check-inline">
                          <input
                            class="form-check-input"
                            type="radio"
                            name="gender"
                            id="gender_female"
                            value="option2"
                          />
                          <label class="form-check-label" for="gender_female"
                            >Female</label
                          >
                        </div>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="form-group">
                        <label class="vertical-form">Username</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Email</label>
                        <input type="text" class="form-control" />
                      </div>

                      <div class="form-group">
                        <label class="vertical-form">Password</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Repeat Password</label>
                        <input type="text" class="form-control" />
                      </div>
                    </div>
                  </div>
                  <h4 class="card-title">Postal Address</h4>
                  <div class="row">
                    <div class="col-md-6">
                      <div class="form-group">
                        <label class="vertical-form">Address Line 1</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Address Line 2</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">State</label>
                        <input type="text" class="form-control" />
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="form-group">
                        <label class="vertical-form">City</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Country</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Postal Code</label>
                        <input type="text" class="form-control" />
                      </div>
                    </div>
                  </div>
                  <div class="text-end">
                    <button type="submit" class="btn btn-primary">Submit</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-12">
            <div class="card">
              <div class="card-header">
                <h4 class="card-title">Two Column Vertical Form</h4>
              </div>
              <div class="card-body">
                <form action="#">
                  <div class="row">
                    <div class="col-md-6">
                      <h4 class="card-title">Personal details</h4>
                      <div class="form-group">
                        <label class="vertical-form">Name:</label>
                        <input type="text" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Password:</label>
                        <input type="password" class="form-control" />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">State:</label>
                        <vue-select
                          :options="state"
                          id="state"
                          placeholder="Select State"
                        />
                      </div>
                      <div class="form-group">
                        <label class="vertical-form">Your Message:</label>
                        <textarea
                          rows="5"
                          cols="5"
                          class="form-control"
                          placeholder="Enter message"
                        ></textarea>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <h4 class="card-title">Personal details</h4>
                      <div class="row">
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">First Name:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">Last Name:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">Email:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">Phone:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-12">
                          <div class="form-group">
                            <label class="vertical-form">Address line:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">Country:</label>
                            <vue-select
                              :options="country"
                              id="country"
                              placeholder="Select Country"
                            />
                          </div>
                        </div>
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">State/Province:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">ZIP code:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                        <div class="col-md-6">
                          <div class="form-group">
                            <label class="vertical-form">City:</label>
                            <input type="text" class="form-control" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="text-end">
                    <button type="submit" class="btn btn-primary">Submit</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- /Page Wrapper -->
  </div>

  <!-- /Main Wrapper -->
</template>
<script>
export default {
  data() {
    return {
      bloodgroup: ["Select", "A+", "O+", "B+", "AB+"],
      state: ["Select State", "California", "Texas", "Florida"],
      country: ["Select Country", "USA", "France", "India", "Spain"],
      title: "Vertical Form",
    };
  },
  components: {},
  mounted() {},
};
</script>
