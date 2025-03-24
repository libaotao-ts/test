import { defineStore } from 'pinia';
import pinia from "@/store";

const characterInfoHook = defineStore('info', {
    state: () => ({
        character: {},
        chatArr: [],
        chat: {},
    }),

    actions: {
        setCharacter(character) {
            this.character = character
        },
        addChat(data) {
            this.chatArr.unshift(data)
        },
        changeChat(data) {
            this.chat = data
        },
        removeChat(index) {
            this.chatArr.splice(index, 1)
            this.chat = {}
        },
        addMessage(data) {
            const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
            if (index !== -1) {
                this.chatArr[index].messages.push(data)
                this.chat = this.chatArr[index]
            }
        },
        restartMessage() {
            const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
            if (index !== -1) {
                this.chatArr[index].messages.pop()
                this.chat = this.chatArr[index]
            }
        }
    },
    persist: true,
})

export function useCharacterInfo() {
    return characterInfoHook(pinia);
}
