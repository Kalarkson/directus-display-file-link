<template>
	<a
		v-if="fileId"
		:href="fileUrl"
		:title="displayTitle"
		target="_blank"
		rel="noopener noreferrer"
		class="file-icon-btn"
		@click.stop
	>
		<v-icon name="description" class="btn-icon" />
		<span class="btn-text">{{ displayTitle }}</span>
	</a>
	<span v-else class="empty-val">—</span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useApi } from '@directus/extensions-sdk';

const props = defineProps<{
	value: any;
}>();

const api = useApi();
const fetchedMeta = ref<{ title?: string; filename_download?: string } | null>(null);

const fileData = computed(() => {
	if (!props.value) return null;
	if (typeof props.value === 'string') return { id: props.value };
	if (typeof props.value === 'object') {
		if (props.value.file) return props.value.file;
		if (props.value.order) return props.value.order;
		return props.value;
	}
	return null;
});

const fileId = computed(() => {
	if (!fileData.value) return null;
	return typeof fileData.value === 'string' ? fileData.value : fileData.value.id;
});

watch(
	fileId,
	async (newId) => {
		fetchedMeta.value = null;
		if (!newId) return;

		const hasFullMeta =
			fileData.value &&
			typeof fileData.value === 'object' &&
			fileData.value.title &&
			fileData.value.filename_download;

		if (!hasFullMeta) {
			try {
				const res = await api.get(`/files/${newId}`, {
					params: { fields: ['title', 'filename_download'] },
				});
				if (res.data?.data) {
					fetchedMeta.value = res.data.data;
				}
			} catch {}
		}
	},
	{ immediate: true }
);

const filenameDownload = computed(() => {
	return (
		(typeof fileData.value === 'object' && fileData.value?.filename_download) ||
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
		(typeof fileData.value === 'object' && fileData.value?.title) ||
		fetchedMeta.value?.title ||
		filenameDownload.value ||
		'Открыть приказ';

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
</script>

<style scoped>
.file-icon-btn {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 4px 10px;
	border-radius: 6px;
	background-color: var(--theme--primary-subdued, rgba(102, 68, 255, 0.14));
	color: var(--theme--primary, #6644ff);
	font-weight: 600;
	font-size: 13px;
	line-height: 1.25;
	text-decoration: none;
	white-space: normal;
	word-break: break-word;
	transition: all 0.15s ease;
	--v-icon-size: 18px;
}

.btn-icon {
	flex-shrink: 0;
}

.file-icon-btn:hover {
	background-color: var(--theme--primary, #6644ff);
	color: #ffffff;
}

.empty-val {
	color: var(--theme--foreground-subdued);
}
</style>
