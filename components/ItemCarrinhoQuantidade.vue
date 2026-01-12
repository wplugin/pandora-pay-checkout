<template>
  <BotaoMaisMenos @click.prevent="$emit('added', item)"/>
  <div class="mx-2" v-text="item?.quantity"></div>
  <BotaoRemoverItem @click.prevent="$emit('subtracted', item)"/>
</template>
<script setup>
import BotaoMaisMenos from "./BotaoMaisMenos.vue";
import BotaoRemoverItem from "./BotaoRemoverItem.vue";

// const props = defineProps(['item'])

const props = defineProps({
  item: {
    type: Object,
    default: {
      id: -1,
      name: '',
      price: 0,
      quantity: 0,
      extra_info: '',
      image: ''
    }
  }
})

</script>