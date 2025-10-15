<template>
  <section class="section">
    <div class="container">
      <nav class="level">
        <div class="level-left">
          <GoBack />
        </div>
      </nav>

      <h1 class="title">Product Detail</h1>
      <p class="subtitle">
        Route param <code>:id</code> = <strong>{{ props.id }}</strong>
      </p>
      <div class="box">
        <p><strong>Name:</strong> (load by id)</p>
        <p><strong>Description:</strong> …</p>
        <p><strong>Images/PDFs/Tags:</strong> …</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import GoBack from '@/components/ui/GoBack.vue';


interface Props {
  id: string
}
const props = defineProps<Props>()

</script>
