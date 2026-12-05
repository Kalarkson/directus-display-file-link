<template>
	<div class="file-interface-wrap">
		<!-- Если файл уже прикреплён -->
		<div v-if="fileId" class="file-loaded-row">
			<a
				:href="fileUrl"
				:title="displayTitle"
				target="_blank"
				rel="noopener noreferrer"
				class="file-open-link"
			>
				<v-icon name="description" class="btn-icon" />
				<span class="btn-text">{{ displayTitle }}</span>
				<v-icon name="open_in_new" small class="ext-icon" />
			</a>

			<button
				v-if="!disabled"
				type="button"
				class="clear-btn"
				title="Удалить файл из поля"
				@click="clearFile"
			>
				<v-icon name="close" small />
			</button>
		</div>

		<!-- Если файл ещё не загружен -->
		<div v-else class="file-upload-row">
			<v-upload
				v-if="!disabled"
				:multiple="false"
				from-library
				from-url
				@input="onUpload"
			/>
			<span v-else class="empty-val">Файл не прикреплён</span>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useApi } from '@directus/extensions-sdk';

const props = defineProps<{
	value: string | Record<string, any> | null;
	disabled?: boolean;
}>();

const emit = defineEmits<{
	(e: 'input', value: string | null): void;
}>();

const api = useApi();
const fetchedMeta = ref<{ title?: string; filename_download?: string } | null>(null);

const fileId = computed(() => {
	if (!props.value) return null;
	return typeof props.value === 'string' ? props.value : props.value.id || null;
});

watch(
	fileId,
	async (newId) => {
		fetchedMeta.value = null;
		if (!newId) return;

		if (typeof props.value === 'object' && props.value?.title && props.value?.filename_download) {
			return;
		}

		try {
			const res = await api.get(`/files/${newId}`, {
				params: { fields: ['title', 'filename_download'] },
			});
			if (res.data?.data) {
				fetchedMeta.value = res.data.data;
			}
		} catch {}
	},
	{ immediate: true }
);

const filenameDownload = computed(() => {
	return (
		(typeof props.value === 'object' && props.value?.filename_download) ||
		fetchedMeta.value?.filename_download ||
		''
	);
});

const fileExtension = computed(() => {
	const name = filenameDownload.value;
	const dotIndex = name.lastIndexOf('.');
	return dotIndex !== -1 ? name.slice(dotIndex).toLowerCase() : '';
});

const displayTitle = computed(() => {
	const rawTitle =
		(typeof props.value === 'object' && props.value?.title) ||
		fetchedMeta.value?.title ||
		filenameDownload.value ||
		'Открыть документ';

	const ext = fileExtension.value;
	if (ext && !rawTitle.toLowerCase().endsWith(ext)) {
		return `${rawTitle}${ext}`;
	}
	return rawTitle;
});

const fileUrl = computed(() => {
	const base = `/assets/${fileId.value}`;
	return fileExtension.value === '.pdf' ? `${base}#view=FitH` : base;
});

function onUpload(fileObj: Record<string, any> | null) {
	if (fileObj && fileObj.id) {
		emit('input', fileObj.id);
	}
}

function clearFile() {
	emit('input', null);
}
</script>

<style scoped>
.file-interface-wrap {
	width: 100%;
}

.file-loaded-row {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	height: 44px;
	padding: 4px 10px;
	border: var(--theme--border-width, 2px) solid var(--theme--form--field--input--border-color, #e0e0e0);
	border-radius: var(--theme--border-radius, 6px);
	background-color: var(--theme--form--field--input--background, transparent);
}

.file-open-link {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	flex: 1;
	min-width: 0;
	padding: 5px 10px;
	border-radius: 6px;
	background-color: var(--theme--primary-subdued, rgba(102, 68, 255, 0.14));
	color: var(--theme--primary, #6644ff);
	font-weight: 600;
	font-size: 14px;
	text-decoration: none;
	transition: all 0.15s ease;
}

.file-open-link:hover {
	background-color: var(--theme--primary, #6644ff);
	color: #ffffff;
}

.btn-icon,
.ext-icon {
	flex-shrink: 0;
}

.btn-text {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.clear-btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 30px;
	height: 30px;
	border: none;
	border-radius: 6px;
	background: transparent;
	color: var(--theme--foreground-subdued);
	cursor: pointer;
	transition: all 0.15s ease;
}

.clear-btn:hover {
	background-color: var(--theme--danger-subdued, rgba(255, 68, 68, 0.14));
	color: var(--theme--danger, #ff4444);
}

/* Делаем зону загрузки файла компактной в одну строку */
.file-upload-row :deep(.v-upload) {
	min-height: 44px !important;
	height: 44px !important;
	padding: 0 12px !important;
	flex-direction: row !important;
	justify-content: flex-start !important;
	gap: 12px !important;
}

/* Скрываем лишнюю надпись "Перетащите файлы сюда", оставляя только компактные кнопки */
.file-upload-row :deep(.v-upload .drag-text),
.file-upload-row :deep(.v-upload p) {
	display: none !important;
}

.file-upload-row :deep(.v-upload .actions) {
	margin-bottom: 0 !important;
}

.empty-val {
	color: var(--theme--foreground-subdued);
	font-size: 14px;
}
</style>