export default {
    mapShippingMethods: (metodosEnvio) => {
        return metodosEnvio.map(method => ({
            id: method.method_id,
            title: method.method_title,
            cost: method.settings.cost.value
        }));
    }
}