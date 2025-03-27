<template>
    <div class="create-center">
        <div class="create-center-container">
            <header>
                <div class="logo pointer" @click="router.go(-1)">
                    <img src="@/assets/pic/logo.png" alt="">AI Chat
                </div>
            </header>
            <div class="title">Create Center</div>
            <div class="create-center-box">
                <div class="create-title">
                    <div class="create-text">Character Name</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-input">
                    <input type="text" placeholder="Give your character a nice name" class="form-control"
                        maxlength="18">
                    <div class="input-count">0/18</div>
                </div>
                <div class="create-title">
                    <div class="create-text">Gender (Unmodified after Creation)</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-gender">
                    <div class="create-gender-item pointer">
                        <div class="doat"></div>
                        <div class="gender-item-name">Male</div>
                    </div>
                    <div class="create-gender-item pointer">
                        <div class="doat"></div>
                        <div class="gender-item-name">Female</div>
                    </div>
                    <div class="create-gender-item pointer">
                        <div class="doat"></div>
                        <div class="gender-item-name">Non-Binary</div>
                    </div>
                </div>
                <div class="create-title">
                    <div class="create-text">Character Photo</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-info">Avatar format can be <span>png</span>, <span>jpeg</span>, It is recommended to
                    upload an avatar with a
                    ratio of <span>1:1</span>. Image size should be less than <span>5MB</span>.It is recommended to
                    upload a vertical image with a
                    ratio of <span>2:3</span> for the chatting background,mage size should be less than
                    <span>5MB</span>.</div>
                <div class="create-tips">Please do not upload images containing underage or exposed genitalia, as this
                    may result in your OC being banned.</div>
                <div class="create-photo">
                    <div class="create-select-item pointer" @click="uploadImg">
                        <div class="default-photo">
                            <div class="upload-icon"><img src="@/assets/pic/upload.png" alt=""></div>
                            <div class="default-photo-text">Click to Set Cover Image</div>
                        </div>
                    </div>
                    <div class="create-select-item pointer" @click="uploadImg">
                        <div class="default-photo">
                            <div class="upload-icon"><img src="@/assets/pic/upload.png" alt=""></div>
                            <div class="default-photo-text">Click to Set Cover Avatar</div>
                        </div>
                    </div>
                </div>
                <div class="create-title">
                    <div class="create-text">Character Tags</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useFileDialog } from '@vueuse/core';
import { watch } from 'vue';

const router = useRouter();

const { open , files } = useFileDialog({
    multiple: false,
    accept: 'image/*',
})

watch(files, (value) => {
    console.log(value);
})

const uploadImg = () => {
    open();
}
</script>

<style lang="scss" scoped>
.create-center {
    width: 100%;
    height: 100vh;
    background-color: #3B3148;
    overflow: auto;

    .create-center-container {
        width: 1200px;
        height: 100%;
        margin: 0 auto;
        overflow: auto;

        header {
            width: 100%;
            height: 48px;
            display: flex;
            justify-content: space-between;
            min-width: 900px;

            .logo {
                font-size: 24px;
                font-weight: 1000;
                display: flex;
                align-items: center;

                img {
                    width: 48px;
                    height: 48px;
                }
            }
        }

        .title {
            font-size: 24px;
            font-weight: 1000;
            margin-top: 20px;
        }

        .create-center-box {
            width: 100%;
            padding: 0 20px;
            margin-top: 20px;

            .create-title {
                display: flex;
                margin: 20px 0;

                .create-text {
                    color: #fff;
                    margin-right: 10px;
                    font-size: 18px;
                }

                img {
                    width: 16px;
                    height: 16px;
                }
            }

            .create-input {
                width: 100%;
                height: 50px;
                background-color: #463E52;
                border-radius: 12px;
                margin: 20px 0;
                padding: 0 10px;
                display: flex;
                align-items: center;
                justify-content: space-between;

                input {
                    width: 60%;
                    height: 100%;
                    border: none;
                    background: transparent;
                    color: #fff;
                }

                .input-count {
                    margin-right: 10px;
                    color: #B3A6BF;
                }
            }

            .create-gender {
                display: flex;
                align-items: center;
                margin: 20px 0;

                .create-gender-item {
                    height: 36px;
                    border-radius: 18px;
                    background-color: #463E52;
                    padding: 5px 20px;
                    display: flex;
                    align-items: center;
                    margin-right: 20px;

                    .doat {
                        width: 12px;
                        height: 12px;
                        border-radius: 50%;
                        border: 1px solid #D9D9D9;
                        margin-right: 5px;
                    }
                }
            }

            .create-info {
                color: #B3A6BF;
                margin-top: 10px;

                span {
                    color: #826EFE;
                }
            }

            .create-tips {
                color: rgba(172, 172, 173, 0.7);
                margin-top: 20px;
                font-size: 14px;
            }

            .create-photo {
                display: flex;
                align-items: center;
                margin-top: 30px;

                .create-select-item {
                    width: 200px;
                    height: 200px;
                    background-color: #463E52;
                    border-radius: 20px;
                    border: 1px dashed #826EFE;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 50px;

                    .default-photo {
                        display: flex;
                        flex-direction: column;
                        align-items: center;

                        .upload-icon {
                            img {
                                width: 50px;
                                height: 50px;
                            }
                        }

                        .default-photo-text {
                            color: #B3A6BF;
                            margin-top: 20px;
                        }
                    }
                }
            }
        }
    }
}
</style>