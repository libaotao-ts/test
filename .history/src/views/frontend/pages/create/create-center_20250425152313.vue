<template>
    <div class="create-center">
        <side-menu></side-menu>
        <div class="create-center-container" :class="[isBleow ? 'create-center-container-bleow' : '']">
            <div class="title">
                <div class="back-btn pointer" @click="clickBack"><img src="@/assets/pic/back.png" alt=""></div> Create
                Center
            </div>
            <div class="create-center-box">
                <div class="create-title">
                    <div class="create-text">Character Name</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-input">
                    <input type="text" placeholder="Give your character a nice name" class="form-control" maxlength="18"
                        v-model="name">
                    <div class="input-count">{{ name ? name.length : 0 }}/18</div>
                </div>
                <div class="create-title">
                    <div class="create-text">Gender (Unmodified after Creation)</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-gender">
                    <div class="create-gender-item pointer" @click="gender = 'male'">
                        <div class="doat" :class="gender === 'male' ? 'active' : ''">
                            <el-icon size="10" color="#000" v-if="gender === 'male'"><Select /></el-icon>
                        </div>
                        <div class="gender-item-name">Male</div>
                    </div>
                    <div class="create-gender-item pointer" @click="gender = 'female'">
                        <div class="doat" :class="gender === 'female' ? 'active' : ''">
                            <el-icon size="10" color="#000" v-if="gender === 'female'"><Select /></el-icon>
                        </div>
                        <div class="gender-item-name">Female</div>
                    </div>
                    <div class="create-gender-item pointer" @click="gender = 'non-binary'">
                        <div class="doat" :class="gender === 'non-binary' ? 'active' : ''">
                            <el-icon size="10" color="#000" v-if="gender === 'non-binary'"><Select /></el-icon>
                        </div>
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
                    <span>5MB</span>.
                </div>
                <div class="create-tips">Please do not upload images containing underage or exposed genitalia, as this
                    may result in your OC being banned.</div>
                <div class="create-photo" :class="[isBleow ? 'create-photo-mobel' : '']">
                    <div class="create-select-item pointer" @click="uploadImg"
                        :class="[isBleow ? 'create-photo-bleow' : '']">
                        <div class="cover-img" v-if="cover"><img :src="cover" alt=""></div>
                        <div class="default-photo" v-else>
                            <div class="upload-icon"><img src="@/assets/pic/upload.png" alt=""></div>
                            <div class="default-photo-text">Click to Set Cover Image</div>
                        </div>
                    </div>
                    <div class="create-select-item pointer" @click="uploadImg"
                        :class="[isBleow ? 'create-photo-bleow' : '']">
                        <div class="avatar-img" v-if="avatar"><img :src="avatar" alt=""></div>
                        <div class="default-photo" v-else>
                            <div class="upload-icon"><img src="@/assets/pic/upload.png" alt=""></div>
                            <div class="default-photo-text">Click to Set Avatar Image</div>
                        </div>
                    </div>
                </div>
                <div class="create-title">
                    <div class="create-text">Character Tags</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-tags">
                    <div class="create-tags-title">What tags does your character have? Select up to 10 tags.</div>
                    <div class="create-tags-group">
                        <div class="tags-group-item pointer" v-for="i in tags">
                            <el-icon @click="removeTag(i)">
                                <CloseBold />
                            </el-icon> {{ i }}
                        </div>
                    </div>
                    <div class="create-add-tags pointer" @click="clickAddTags">+ Add Tags</div>
                    <div class="create-tags-container" v-if="showTags">
                        <div class="select-tags-title">
                            Select your tags ( {{ tags.length }} / 10 )
                            <el-icon size="16" class="right-icon pointer" :class="{ 'rotated': isExpanded }"
                                @click="toggleIcon">
                                <ArrowRightBold />
                            </el-icon>
                        </div>
                        <div class="select-tags-item pointer" :class="tags.includes(i.name) ? 'active' : ''"
                            v-for="i in tagsArr" v-if="isExpanded" @click="clickTags(i)">
                            <div class="select-doat" :class="tags.includes(i.name) ? 'active' : ''">
                                <el-icon size="14" color="#000" v-if="tags.includes(i.name)"><Select /></el-icon>
                            </div>
                            <div class="select-name">{{ i.name }}</div>
                            <div class="select-right"><img src="@/assets/pic/fire.png" alt=""> <span>{{ i.count
                            }}</span></div>
                        </div>
                    </div>
                </div>
                <div class="create-title">
                    <div class="create-text">Visibility</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-visibility">
                    <div class="create-visibility-item">
                        <div class="visibility-doat pointer" :class="isPublic ? 'active' : ''" @click="isPublic = true">
                            <el-icon color="#000" v-if="isPublic">
                                <Check />
                            </el-icon>
                        </div>
                        <div class="visibility-name">Public: Everyone can chat</div>
                    </div>
                    <div class="create-visibility-item">
                        <div class="visibility-doat pointer" :class="isPublic ? '' : 'active'"
                            @click="isPublic = false">
                            <el-icon color="#000" v-if="!isPublic">
                                <Check />
                            </el-icon>
                        </div>
                        <div class="visibility-name">Private: Only you can chat</div>
                    </div>
                    <div class="create-visibility-info">Who can talk to them? Please do not use other creators' public
                        characters directly. If the original creator requests, we will make your character private or
                        banned. If you set your character to public, please follow the guidelines above.</div>
                </div>
                <div class="create-title">
                    <div class="create-text">Intro</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-aiwrite">
                    <el-input v-model="intro" autosize type="textarea"
                        placeholder="A brief description of your character. This description will appear on your character details page." />
                    <div class="ai-write-btn pointer" @click="clickAiWrite(0)"><img src="@/assets/pic/ai-write-btn.png"
                            alt=""></div>
                </div>
                <div class="create-title">
                    <div class="create-text">Personality</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-info" style="margin-bottom: 15px;">
                    A detailed description and characteristics of the character, such as appearance, likes, dislikes,
                    experience, behavior, etc. These contents will affect the character chat experience. It is
                    recommended to describe as detailed as possible. Recommend char count for personality is 200-2000.
                </div>
                <div class="create-aiwrite">
                    <el-input v-model="personality" autosize type="textarea" />
                    <div class="ai-write-btn pointer" @click="clickAiWrite(1)"><img src="@/assets/pic/ai-write-btn.png"
                            alt=""></div>
                </div>
                <div class="create-title">
                    <div class="create-text">Opening</div>
                    <img src="@/assets/pic/star.png" alt="">
                </div>
                <div class="create-info" style="margin-bottom: 15px;">The first message your character sends</div>
                <div class="create-aiwrite">
                    <el-input v-model="greeting" autosize type="textarea"
                        placeholder="e.g. Hello {{user}}. How are you today?" />
                    <div class="ai-write-btn pointer" @click="clickAiWrite(2)"><img src="@/assets/pic/ai-write-btn.png"
                            alt=""></div>
                </div>
                <div class="create-submit-btn pointer" @click="submit">Create</div>
                <div class="create-cancle-btn pointer" @click="cancle">Cancle</div>
            </div>
        </div>
    </div>
    <ImgCorpper v-model:dialogVisibleCorpper="dialogVisibleCorpper" @confirm="imgConfirm" :imgUrl="imgUrl"></ImgCorpper>
</template>

<script setup>
import ImgCorpper from '@/components/mine/img-corpper.vue';
import { useRouter } from 'vue-router';
import { useFileDialog } from '@vueuse/core';
import { watch, ref, onMounted, inject } from 'vue';
import { getTags, getAiText, uploadImage, addOcCharacter } from '@/utils/api'
import { ElLoading } from 'element-plus'
import { useMainStore } from "@/store/main";
import { useCharacterInfo } from '@/store/info';
import { storeToRefs } from "pinia";
import { base64ToFile } from '@/utils/global';
import { useRoute } from 'vue-router';
import { useMediaQuery } from '@vueuse/core';

const isBleow = useMediaQuery('(max-width: 767px)');
const route = useRoute()
const store = useCharacterInfo();
const mainStore = useMainStore();
const { user } = storeToRefs(mainStore);
const { cloneData } = storeToRefs(store);
const action = inject('actionDialog') // action弹窗
const router = useRouter();

const name = ref('');
const gender = ref('');
const imgUrl = ref('');
const avatar = ref('');
const cover = ref('');
const intro = ref('');
const personality = ref('');
const greeting = ref('');
const tags = ref([]);
const isPublic = ref(true);
const tagsArr = ref([]);
const showTags = ref(false);
const isExpanded = ref(true);
const dialogVisibleCorpper = ref(false);
const originFile = ref(null);
const coverUrl = ref('')
const avatarUrl = ref('')

onMounted(() => {
    getTagsList();

    if (route.query.action === 'clone' && cloneData.value) {
        name.value = cloneData.value.name || cloneData.value.theme;
        gender.value = cloneData.value.gender;
        avatar.value = cloneData.value.avatar;
        cover.value = cloneData.value.cover;
        intro.value = cloneData.value.bio || '';
        tags.value = cloneData.value.personality
        personality.value = cloneData.value.description || '';
        greeting.value = cloneData.value.greeting || '';
        avatarUrl.value = cloneData.value.avatar;
        coverUrl.value = cloneData.value.cover;
    }
})

const toggleIcon = () => isExpanded.value = !isExpanded.value

const { open, files } = useFileDialog({
    multiple: false,
    accept: 'image/png, image/jpeg',
})

watch(files, (value) => {
    if (!value.length) return
    if (value[0].type !== 'image/png' && value[0].type !== 'image/jpeg') {
        action({
            title: 'Warning',
            message: 'Image format should be png or jpeg',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    if (value[0].size > 5 * 1025 * 1024) {
        action({
            title: 'Warning',
            message: 'Image size should be less than 5MB',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    } else {
        originFile.value = value[0]
        const reader = new FileReader()
        reader.readAsDataURL(value[0])
        reader.onload = () => {
            imgUrl.value = reader.result
            dialogVisibleCorpper.value = true
        }
    }
})

const uploadImg = () => {
    open();
}

const imgConfirm = async (data) => {
    if (data) {
        const loading = ElLoading.service({
            lock: false,
            text: 'Loading',
            background: 'rgba(0, 0, 0, 0.7)',
            customClass: 'el-custom-loading'
        })

        const file = base64ToFile(data, new Date().getTime())
        const formData = new FormData();
        formData.append('image', file);

        const coverFile = new FormData();
        coverFile.append('image', originFile.value);

        try {
            const res = await uploadImage(formData);
            if (res.url) {
                avatarUrl.value = res.url
            }

            const res2 = await uploadImage(coverFile);
            if (res2.url) {
                coverUrl.value = res2.url
            }

            if (imgUrl.value) {
                cover.value = imgUrl.value
            }

            if (data) {
                avatar.value = data
            }
            loading.close()
            dialogVisibleCorpper.value = false
        } catch (error) {
            dialogVisibleCorpper.value = false
            console.log('uploadImage 错误:', error);
            loading.close()
        }

    } else {
        dialogVisibleCorpper.value = false
        action({
            title: 'Upload error',
            message: 'Please upload a valid image',
            type: 'fail',
            confirmText: 'OK',
        })
    }
}

// 点击add tags
const clickAddTags = () => {
    showTags.value = true;
    isExpanded.value = true;
}

// 获取tags列表
const getTagsList = async () => {
    try {
        const res = await getTags();
        console.log('get 响应:', res);
        if (Array.isArray(res) && res.length > 0) {
            tagsArr.value = res
        }
    } catch (error) {
        console.log('get 错误:', error);
    }
}

// 选择标签
const clickTags = (data) => {
    const index = tags.value.findIndex(item => item === data.name);
    if (index === -1) {
        if (tags.value.length < 10) {
            tags.value.push(data.name);
        }
    } else {
        tags.value.splice(index, 1);
    }
}

// 删除标签
const removeTag = (data) => {
    const index = tags.value.findIndex(item => item === data);
    if (index !== -1) {
        tags.value.splice(index, 1);
    }
}

// 点击AI生成文字
const clickAiWrite = (type) => {
    const data = {
        type: type + '',
        text: ''
    }
    if (type === 0) {
        data.text = intro.value
    } else if (type === 1) {
        data.text = personality.value
    } else if (type === 2) {
        data.text = greeting.value
    }

    if (!data.text.trim()) {
        action({
            title: 'Warning',
            message: 'Please enter some details for better use of AI Write',
            type: 'warn',
            confirmText: 'OK',
        })
    } else {
        aiWrite(data)
    }
}

// ai生成文字
const aiWrite = async (data) => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await getAiText({
            type: data.type,
            text: data.text
        });
        console.log('get 响应:', res);
        if (res) {
            if (res === 'Generation failed, please try again.') {
                action({
                    title: 'Sorry',
                    message: 'Generation failed, please try again.',
                    type: 'fail',
                    confirmText: 'OK',
                })
                return
            }

            if (data.type === '0') {
                intro.value = res
            } else if (data.type === '1') {
                personality.value = res
            } else if (data.type === '2') {
                greeting.value = res
            }
        } else {
            action({
                title: 'AI Write Error',
                message: 'Ai generation failed, please enter details or try again',
                type: 'fail',
                confirmText: 'OK',
            })
        }
        loading.close()
    } catch (error) {
        console.log('get 错误:', error);
        loading.close()
    }
}

// 提交创建
const submit = async () => {
    if (!name.value.trim()) {
        action({
            title: 'Warning',
            message: 'Please enter a name for your character',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    if (!gender.value) {
        action({
            title: 'Warning',
            message: 'Please set the character gender',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    if (!cover.value) {
        action({
            title: 'Warning',
            message: 'Please set the character background',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }


    if (!tags.value.length) {
        action({
            title: 'Warning',
            message: 'Please set the character tags',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    if (!intro.value.trim()) {
        action({
            title: 'Warning',
            message: 'Please enter the character description',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    if (!personality.value.trim() || personality.value.length < 50) {
        action({
            title: 'Warning',
            message: personality.value.length > 49 ? 'Please enter the personality at least 50 characters' : 'Please enter the character personality',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    if (!greeting.value.trim()) {
        action({
            title: 'Warning',
            message: 'Please enter the character greeting',
            type: 'warn',
            confirmText: 'OK',
        })
        return
    }

    const obj = {
        userId: user.value.user_id,
        name: name.value,
        gender: gender.value,
        avatar: avatarUrl.value,
        cover: coverUrl.value,
        intro: intro.value,
        personality: personality.value,
        greeting: greeting.value,
        tags: tags.value,
        is_public: isPublic.value
    }

    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await addOcCharacter(obj);
        if (res.uuid) {
            const result = action({
                title: 'Success',
                message: 'Character created successfully',
                type: 'success',
                confirmText: 'OK',
            })
            if (result) {
                router.push({
                    path: '/create',
                    query: {
                        action: 'create'
                    }
                })
            }
        } else {
            action({
                title: 'Error',
                message: 'Character creation failed, please try again',
                type: 'fail',
                confirmText: 'OK',
            })
        }
        loading.close()
    } catch (error) {
        console.log('get 错误:', error);
        loading.close()
    }
}

// 取消创建
const cancle = () => {
    router.go(-1)
}
</script>

<style lang="scss" scoped>
@media (max-width: 768px) {
    .create-center {
        padding-left: 0;
    }
}

@media (min-width: 768px) and (max-width: 991px) {
    .create-center {
        padding-left: 0;
    }
}

@media (min-width: 991px) {
    .create-center {
        padding-left: 242px;
    }
}

.create-center {
    width: 100%;
    height: 100vh;
    background-color: #20182e;
    overflow: auto;

    .create-center-container {
        width: 100%;
        padding: 0 24px;


        .title {
            font-size: 24px;
            font-weight: 500;
            margin-top: 20px;
            display: flex;
            align-items: center;

            .back-btn {
                position: absolute;
                top: 10px;
                left: 10px;
                width: 100px;
                height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }
        }

        .create-center-box {
            width: 100%;
            padding: 0 20px;
            margin-top: 20px;
            padding-bottom: 50px;

            .create-title {
                display: flex;
                margin: 20px 0;

                .create-text {
                    color: #fff;
                    margin-right: 10px;
                    font-size: 18px;
                }

                img {
                    width: 20px;
                    height: 20px;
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
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .active {
                        background-color: #fff;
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

                    .cover-img {
                        width: 100%;
                        height: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }

                    .avatar-img {
                        width: 100%;
                        height: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;


                        img {
                            max-width: 100%;
                            max-height: 100%;
                            border-radius: 20px;
                        }
                    }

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
                            text-align: center;
                        }
                    }
                }

                .create-photo-bleow {
                    width: 48%;
                    margin-right: 0;
                }
            }

            .create-photo-mobel {
                justify-content: space-between;
            }

            .create-tags {
                width: 100%;
                height: auto;
                padding: 20px 40px;
                background-color: #463E52;
                border-radius: 20px;

                .create-tags-title {
                    color: #B3A6BF;
                    margin-bottom: 15px;
                }

                .create-tags-group {
                    width: 100%;
                    display: flex;
                    flex-wrap: wrap;

                    .tags-group-item {
                        display: inline-block;
                        padding: 3px 15px;
                        border-radius: 18px;
                        background-color: #665096;
                        margin-right: 15px;
                        margin-bottom: 10px;
                        display: flex;
                        align-items: center;

                        img {
                            max-width: 16px;
                            max-height: 16px;
                            margin-left: 5px;
                        }
                    }

                    .tags-group-item:hover {
                        background-color: #826EFE;
                    }
                }

                .create-add-tags {
                    width: 100%;
                    background-color: #362D42;
                    border-radius: 10px;
                    height: 50px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #fff;
                    margin-top: 20px;
                    margin-bottom: 10px;
                }

                .create-tags-container {
                    width: 100%;
                    margin-top: 20px;

                    .select-tags-title {
                        color: #fff;
                        margin-bottom: 20px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding: 0 5px;
                        font-size: 16px;

                        .right-icon {
                            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                        }

                        .rotated {
                            transform: rotate(90deg);
                        }
                    }

                    .select-tags-item {
                        width: 100%;
                        height: 50px;
                        display: flex;
                        align-items: center;
                        padding: 0 25px;
                        background-color: #362D42;
                        border-radius: 10px;
                        margin-bottom: 10px;

                        .select-doat {
                            width: 18px;
                            height: 18px;
                            border-radius: 50%;
                            border: 1px solid #D9D9D9;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        }

                        .active {
                            background-color: #fff;
                        }

                        .select-name {
                            color: #fff;
                            margin-left: 15px;
                            font-size: 16px;
                        }

                        .select-right {
                            margin-left: auto;
                            display: flex;
                            align-items: center;

                            img {
                                max-width: 20px;
                                max-height: 20px;
                            }

                            span {
                                color: #fff;
                                margin-left: 10px;
                            }
                        }
                    }

                    .select-tags-item:hover {
                        background-color: rgba(102, 79, 151, 0.4);
                    }

                    .active {
                        background-color: #665096;
                    }
                }
            }

            .create-visibility {
                width: 100%;
                height: auto;
                padding: 20px 40px;
                background-color: #463E52;
                border-radius: 20px;

                .create-visibility-item {
                    display: flex;
                    align-items: center;
                    margin-bottom: 12px;

                    .visibility-doat {
                        width: 16px;
                        height: 16px;
                        border-radius: 50%;
                        border: 1px solid #D9D9D9;
                        margin-right: 15px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .active {
                        background-color: #9367FE;
                        border: none;
                    }
                }

                .create-visibility-info {
                    background-color: #362D42;
                    border-radius: 10px;
                    padding: 20px;
                    font-size: 14px;
                    color: #B3A6BF;
                    margin-top: 30px;
                }
            }

            .create-aiwrite {
                width: 100%;
                padding: 20px;
                background-color: #463E52;
                border-radius: 20px;


                :deep(.el-textarea) {
                    border: none !important;
                    box-shadow: none !important;
                }

                :deep(.el-textarea__inner) {
                    width: 100%;
                    border: none !important;
                    box-shadow: none !important;
                    background: transparent;
                    font-size: 16px;
                    color: #fff;
                    resize: none;
                }

                textarea {
                    width: 100%;
                    min-height: 80px;
                    border: none;
                    border-radius: 10px;
                    background: transparent;
                    font-size: 16px;
                    color: #fff;
                    resize: none;
                }

                textarea::placeholder {
                    color: #B3A6BF;
                }

                .ai-write-btn {
                    width: 120px;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-left: auto;
                    margin-top: 70px;

                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }
            }

            .create-submit-btn {
                width: 50%;
                height: 56px;
                color: #fff;
                background: linear-gradient(to right, #9D74FE, #814FFF);
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 18px;
                border-radius: 28px;
                margin: 100px auto 20px auto;
            }

            .create-cancle-btn {
                width: 50%;
                height: 56px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 40px auto;
                border-radius: 28px;
                background: #463e52;
                color: #fff;
                font-size: 18px;
                font-weight: bold;
            }
        }
    }

    .create-center-container-bleow {
        padding: 0 7px;
    }
}
</style>