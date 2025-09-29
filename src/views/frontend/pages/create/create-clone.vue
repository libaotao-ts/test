<template>
    <div class="create-clone" v-if="showClone" :class="[isBelow ? 'create-clone-below' : '']">
        <div class="back-btn pointer" @click="clickBack"><img src="@/assets/pic/back.png" alt=""></div>

        <!-- 左侧人物信息 -->
        <div class="clone-content" v-if="curClone" :class="[isBelow ? 'clone-content-below' : '']">
            <div class="chat-main-avatar">
                <img :src="curClone.avatar" alt="avatar" v-if="curClone.avatar">
                <img :src="curClone.cover" alt="avatar" v-else>
                <p>{{ curClone.name || curClone.theme }}</p>
            </div>
            <div class="clone-title">Opening</div>
            <div class="clone-box">
                <div class="clone-text">{{ curClone.greeting || '' }}</div>
            </div>
            <div class="clone-title" v-if="curClone.bio">Intro</div>
            <div class="clone-box" v-if="curClone.bio">
                <div class="clone-text">{{ curClone.bio || '' }}</div>
            </div>
            <div class="clone-title" v-if="curClone.description">Personality</div>
            <div class="clone-box" v-if="curClone.description">
                <div class="clone-text" v-for="i in personText(curClone.description)">{{ i }}</div>
            </div>
            <div class="create-submit-btn pointer" @click="clickCreate">Create</div>
        </div>

        <!-- 右侧人物信息 -->
        <div class="clone-right" v-if="curClone && !isBelow">
            <div class="sidebar-body">
                <div class="mt-0 right_sidebar_logo">
                    <figure class="avatar avatar-xl">
                        <img :src="curClone.cover" alt="image" />
                    </figure>
                    <div class="chat-member-details">
                        <div class="member-details">
                            <ul>
                                <li class="info-name">
                                    <div class="left">{{ curClone.name || curClone.theme }}
                                        <img :src="genderImg(curClone.gender)" alt="">
                                    </div>
                                </li>
                                <li class="intro text-ellipsis">
                                    <span>Intro.</span> {{ curClone.bio }}
                                </li>
                                <li class="tags">
                                    <div class="item" v-for="item, index in curClone.personality" :key="index">{{ item
                                    }}</div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            <div class="right-title">Clone From</div>
            <div class="right-group">
                <div class="role-play-item" v-for="i in props.ocArr">
                    <div class="role-play-item-box">
                        <div class="item-box-left">
                            <div class="left-img-box"><img v-lazyload="i.cover" alt=""></div>
                        </div>
                        <div class="item-box-right">
                            <div class="role-play-item-name"> <p>{{ i.name || i.theme }}</p>
                                <img :src="genderImg(i.gender)" alt="">
                            </div>
                            <div class="role-play-item-tags">
                                <div class="item" v-for="item, index in i.personality.slice(0, 2)" :key="index">{{
                                    item }}</div>
                            </div>
                            <div class="role-play-item-intro">
                                {{ i.bio }}
                            </div>
                        </div>
                    </div>
                    <div class="role-play-item-btn pointer" @click="clickClone(i)">{{ i.chat_count }} Used</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { defineEmits, defineProps } from 'vue'
import { useRouter } from 'vue-router'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMediaQuery } from '@vueuse/core'

const isBelow = useMediaQuery('(max-width: 767px)')
const props = defineProps({
  showClone: {
    type: Boolean,
    default: false
  },
  curClone: {
    type: Object,
    default: null
  },
  ocArr: {
    type: Array,
    default: () => []
  }
})

const router = useRouter()
const store = useCharacterInfo()
const emit = defineEmits(['back', 'clone'])

const clickBack = () => {
  emit('back')
}

// 处理人物文本
const personText = (str) => {
  if (str) {
    const arr = str.split('\n')
    const result = arr.slice(0, 6)
    result[6] = result[6] + '...'
    return result
  } else {
    return ''
  }
}

// 性别icon
const genderImg = (data) => {
  const str = data.toLowerCase()
  return require(`@/assets/pic/${str}.png`)
}

// 点击克隆
const clickClone = (data) => {
  emit('clone', data, props.ocArr)
}

// 创建oc数据
const clickCreate = () => {
  store.setCloneData(props.curClone)
  router.push({
    path: '/create-center',
    query: {
      action: 'clone'
    }
  })
  emit('back')
}

// 去除本身
// const filterOc = () => {
//   const newArr = props.ocArr.filter(item => item.uuid !== props.curClone.uuid)
//   return newArr
// }
</script>

<style lang="scss" scoped>
.create-clone {
    width: 100%;
    height: 100%;
    background-color: #20182e;
    position: relative;
    display: flex;

    ::-webkit-scrollbar:horizontal {
        width: 0;
        height: 0;
        display: none;
    }

    ::-webkit-scrollbar {
        width: 0;
        height: 0;
        display: none;
    }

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

    .clone-content {
        flex: 1;
        height: 100%;
        padding: 0 10%;
        overflow-y: auto;

        .chat-main-avatar {
            width: 200px;
            border-radius: 50%;
            margin: 20px auto;
            display: flex;
            flex-direction: column;
            align-items: center;

            img {
                width: 80px;
                height: 80px;
                border-radius: 50%;
                object-fit: cover;
            }

            p {
                font-size: 18px;
                font-weight: 700;
                color: #fff;
                margin-top: 5px;
                text-align: center;
            }
        }

        .clone-title {
            color: #fff;
            font-size: 20px;
            font-weight: bold;
            font-style: italic;
            text-decoration: underline;
        }

        .clone-box {
            width: 100%;
            padding: 10px 25px;
            border-radius: 20px;
            background-color: #332940;
            margin: 20px 0;

            .clone-text {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 4;
                overflow: hidden;
                text-overflow: ellipsis;
                color: #B3A6BF;
            }
        }

        .create-submit-btn {
            width: 60%;
            height: 56px;
            color: #fff;
            background: linear-gradient(to right, #9D74FE, #814FFF);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 18px;
            border-radius: 8px;
            margin: 80px auto 50px auto;
        }
    }

    .clone-content-below {
        padding: 0 20px;
    }

    .clone-right {
        width: 362px;
        height: 100%;
        overflow: auto;
        background-color: #1c1427;

        .sidebar-body {
            padding: 0;
        }

        .mt-0.right_sidebar_logo {
            .avatar {
                width: 100%;
                padding-top: 100%;
                position: relative;
                margin: 0;

                >div {
                    position: absolute;
                    top: 0;
                    left: 0;
                    z-index: 9;
                    width: 100%;
                }

                img {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    border-radius: 0;
                }
            }

            .chat-member-details {
                padding: 0 10px;

                .member-details {
                    ul {
                        .info-name {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;

                            .left {
                                flex: 1;
                                font-size: 22px;
                                font-weight: bold;
                                margin-right: 20px;

                                img {
                                    max-width: 22px;
                                    max-height: 22px;
                                    margin-left: 5px;
                                }
                            }

                            div {
                                font-size: 16px;
                            }
                        }

                        .intro {
                            -webkit-line-clamp: 4;
                            line-height: 24px;
                            color: #88898F;
                            padding-right: 10px;
                            margin-top: 10px;

                            span {
                                font-weight: 700;
                                color: #88898F;
                            }

                        }

                        .tags {
                            display: flex;
                            flex-wrap: wrap;
                            margin-top: 10px;

                            .item {
                                background: #2B2B2B;
                                line-height: 25px;
                                padding: 5px 18px;
                                border-radius: 6px;
                                margin: 0 12px 12px 0;
                                font-size: 14px;
                            }
                        }
                    }
                }
            }
        }

        .right-title {
            color: #fff;
            font-weight: 500;
            font-size: 18px;
            margin: 10px;
        }

        .right-group {
            padding: 0 20px;

            .role-play-item {
                width: 100%;
                height: 180px;
                margin: 30px 0;
                position: relative;

                .role-play-item-box {
                    width: 100%;
                    height: 180px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background-color: #323344;
                    border-radius: 16px;

                    .item-box-left {
                        width: 120px;
                        height: 100%;
                        background-color: #4c3f8c;
                        border-radius: 16px;

                        .left-img-box {
                            width: 100%;
                            height: 100%;
                            border: 2px solid #fff;
                            border-radius: 16px;
                            transform: rotate(-10deg);

                            img {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                border-radius: 16px;
                            }
                        }
                    }

                    .item-box-right {
                        flex: 1;
                        height: 100%;
                        border-radius: 0 10px 10px 0;
                        padding: 5px 15px 30px 20px;

                        .role-play-item-name {
                            color: #fff;
                            font-size: 18px;
                            font-weight: 500;
                            display: flex;
                            align-items: center;
                            p{
                                display: -webkit-box;
                                -webkit-box-orient: vertical;
                                -webkit-line-clamp: 2;
                                overflow: hidden;
                                text-overflow: ellipsis;
                                margin-bottom:0
                            }
                            img {
                                max-width: 20px;
                                max-height: 20px;
                                margin-left: 5px;
                            }
                        }

                        .role-play-item-tags {
                            display: flex;
                            flex-wrap: wrap;
                            margin-top: 5px;

                            .item {
                                display: inline-block;
                                background-color: #6357B5;
                                border-radius: 8px;
                                margin: 0 5px 5px 0;
                                font-size: 12px;
                                padding: 5px;
                            }
                        }

                        .role-play-item-intro {
                            display: -webkit-box;
                            -webkit-box-orient: vertical;
                            -webkit-line-clamp: 2;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            font-size: 14px;
                        }
                    }
                }

                .role-play-item-btn {
                    position: absolute;
                    right: 40px;
                    bottom: -10px;
                    width: 120px;
                    height: 34px;
                    background: linear-gradient(to right, #9D74FE, #814FFF);
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #fff;
                    font-weight: 500;
                }
            }
        }
    }
}

.create-clone-below {
    padding-bottom: 60px;
}
</style>
