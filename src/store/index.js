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

    // Avoid blocking first paint while persisted state is being restored.
    store.$isHydrated = false
    store.$_hydratePromise = null

    const hydrateStore = async () => {
      if (store.$_hydratePromise) return store.$_hydratePromise

      store.$_hydratePromise = localForage.getItem(store.$id)
        .then(data => {
          if (data) store.$patch(JSON.parse(data))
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

    // 增强订阅逻辑[7](@ref)
    let pendingUpdate = null
    store.$subscribe((mutation, state) => {
      if (!store.$isHydrated) {
        pendingUpdate = state
        return
      }

      localForage.setItem(store.$id, JSON.stringify(state))
        .catch(error => console.error(`保存 ${store.$id} 失败:`, error))
    })

    // Handle the pending state after hydration has completed.
    store.$hydrate().then(() => {
      if (pendingUpdate) {
        localForage.setItem(store.$id, JSON.stringify(pendingUpdate))
      }
    })
  }
}

const partialPersistencePlugin = createSpecificPersistencePlugin(['main', 'info'])
pinia.use(partialPersistencePlugin)

export default pinia
