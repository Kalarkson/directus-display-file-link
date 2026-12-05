import { defineDisplay } from '@directus/extensions-sdk';
import DisplayComponent from './display.vue';

export default defineDisplay({
	id: 'file-direct-link',
	name: 'Прямая ссылка на файл',
	icon: 'open_in_new',
	description: 'Открывает прикреплённый файл в новой вкладке по клику без открытия строки',
	component: DisplayComponent,
	options: null,
	types: ['uuid', 'string', 'integer', 'bigInteger', 'json', 'alias'],
	localTypes: ['file', 'm2o', 'standard'],
	fields: ['id', 'title', 'filename_download'],
});
