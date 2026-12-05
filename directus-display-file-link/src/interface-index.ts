import { defineInterface } from '@directus/extensions-sdk';
import InterfaceComponent from './interface.vue';

export default defineInterface({
	id: 'file-direct-interface',
	name: 'Файл с открытием в один клик',
	icon: 'open_in_new',
	description: 'Позволяет открыть загруженный файл в новой вкладке по клику, а также загрузить или удалить файл',
	component: InterfaceComponent,
	types: ['uuid'],
	localTypes: ['file'],
	group: 'relational',
	relational: true,
	options: null,
});
