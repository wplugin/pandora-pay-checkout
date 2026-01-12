<template>
  <svg @click="$emit('clicked')" class="cursor-pointer w-5 h-5 p-1 bg-gray-700 rounded text-white fill-current font-bold" viewBox="0 0 448 512">
    <path
        d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32V224H48c-17.7 0-32 14.3-32 32s14.3 32 32 32H192V432c0 17.7 14.3 32 32 32s32-14.3 32-32V288H400c17.7 0 32-14.3 32-32s-14.3-32-32-32H256V80z"/>
  </svg>
</template>
<script setup>

</script>