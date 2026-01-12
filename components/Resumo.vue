<template>
  <div class="text-left text-sm font-bold text-white grid grid-cols-12">
    <div class="rounded-l-xl bg-primary-600 col-span-10 px-5 py-5">
      <slot></slot>
    </div>
    <div class="bg-primary-500 text-center flex items-center col-span-2 rounded-r-xl">
      <a href="#" class="underline text-black mx-auto"
         @click.prevent="abrirAlteracao">Alterar</a>
    </div>
  </div>
</template>
<script setup>
const emit = defineEmits(['alterar'])
const abrirAlteracao = () => {
  emit('alterar')
}
</script>