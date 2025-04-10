import { createApp } from 'vue';
import GlobalDialog from '@/components/mine/action-dialog.vue';

// action弹窗
const createDialog = (options) => {
    const mountNode = document.createElement('div');
    document.body.appendChild(mountNode);

    return new Promise((resolve) => {
        const dialogApp = createApp(GlobalDialog, {
            ...options,
            visible: true,
            // 核心优化点：通过 Props 传递回调[4](@ref)
            onConfirm: () => {
                resolve(true);
                handleDestroy();
            },
            onCancel: () => {
                resolve(false);
                handleDestroy();
            },
            'onUpdate:visible': (val) => {
                if (!val) handleDestroy();
            }
        });

        const handleDestroy = () => {
            setTimeout(() => {
                dialogApp.unmount();
                document.body.removeChild(mountNode);
            }, 300);
        };

        dialogApp.mount(mountNode);
    });
};

export default createDialog;