<!-- products/ProductDeleteConfirm-->
<template>
  <div>
    <p>Are you sure you want to delete <strong>{{ name }}</strong>?</p>
    <div class="is-flex is-justify-content-flex-end mt-4">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">No</button>
      <button class="button is-danger" type="button" @click="$emit('confirm')">Yes, delete</button>
    </div>
  </div>
</template>
<script setup lang="ts">
defineProps<{ name: string }>()
defineEmits<{ (e: 'confirm'): void; (e: 'cancel'): void }>()
</script>