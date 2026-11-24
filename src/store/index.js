import { createPinia } from 'pinia'
import localForage from 'localforage'

const pinia = createPinia()

// 部分持久化到indexDB
// const createSpecificPersistencePlugin = (storeIds = []) => {
//     return ({ store }) => {
//         if (!storeIds.includes(store.$id)) {
//             return;
//         }

//         let isStateLoaded = false;

//         localForage.getItem(store.$id).then((data) => {
//             if (data) {
//                 const state = JSON.parse(data);
//                 Object.assign(store.$state, state);
//             }
//             isStateLoaded = true;
//         }).catch((error) => {
//             console.error(`Error loading state for store ${store.$id}:`, error);
//         });

//         store.$subscribe((mutation, state) => {
//             if (isStateLoaded) {
//                 localForage.setItem(store.$id, JSON.stringify(state)).catch((error) => {
//                     console.error(`Error saving state for store ${store.$id}:`, error);
//                 });
//             }
//         });
//     };
// };

const createSpecificPersistencePlugin = (storeIds = []) => {
  return ({ store }) => {
    if (!storeIds.includes(store.$id)) return

    // Story 聊天只是从故事仓库投影出来的临时聊天视图，不能和普通聊天一起写进 info 快照。
    // 否则刷新时会先恢复一份过期的 Story messages，再覆盖/挤掉普通聊天状态。
    const normalizeInfoState = (state) => {
      if (store.$id !== 'info' || !state || typeof state !== 'object') return state
      const normalChats = Array.isArray(state.chatArr)
        ? state.chatArr.filter(item => !item?.isStorySession)
        : []
      const currentConversationId = normalChats.some(
        item => item?.init?.conversation === state.curConversationId
      )
        ? state.curConversationId
        : (normalChats[0]?.init?.conversation || '')
      return {
        ...state,
        chatArr: normalChats,
        curConversationId: currentConversationId
      }
    }

    const serializeState = (state) => JSON.stringify(normalizeInfoState(state))

    // Avoid blocking first paint while persisted state is being restored.
    store.$isHydrated = false
    store.$_hydratePromise = null

    const hydrateStore = async() => {
      if (store.$_hydratePromise) return store.$_hydratePromise

      store.$_hydratePromise = localForage.getItem(store.$id)
        .then(data => {
          if (!data) return
          const persisted = typeof data === 'string' ? JSON.parse(data) : data
          store.$patch(normalizeInfoState(persisted))
        })
        .catch(error => {
          console.error(`加载 ${store.$id} 失败:`, error)
        })
        .finally(() => {
          store.$isHydrated = true
        })

      return store.$_hydratePromise
    }

    // Expose a fire-and-forget hydration API while keeping compatibility.
    store.$hydrate = hydrateStore

    // 增强订阅逻辑：IndexedDB 写入必须串行，否则 Story 临时会话切入/切出时，
    // 较早的快照可能晚于最新快照完成写入，刷新后会恢复旧的普通聊天消息。
    let pendingUpdate = null
    let persistChain = Promise.resolve()
    const persistState = (serializedState) => {
      persistChain = persistChain
        .catch(() => undefined)
        .then(() => localForage.setItem(store.$id, serializedState))
        .catch(error => console.error(`保存 ${store.$id} 失败:`, error))
      return persistChain
    }

    store.$subscribe((mutation, state) => {
      // 先序列化快照，不能把仍会变化的 reactive state 引用交给异步写入队列。
      const serializedState = serializeState(state)
      if (!store.$isHydrated) {
        pendingUpdate = serializedState
        return
      }

      void persistState(serializedState)
    })

    // Handle the pending state after hydration has completed.
    store.$hydrate().then(() => {
      if (pendingUpdate) {
        const serializedState = pendingUpdate
        pendingUpdate = null
        void persistState(serializedState)
      }
    })
  }
}

const partialPersistencePlugin = createSpecificPersistencePlugin(['main', 'info'])
pinia.use(partialPersistencePlugin)

export default pinia
