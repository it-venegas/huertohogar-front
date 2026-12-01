let token = null;

export const getToken = () => token;
export const guardarToken = (nuevo) => {
    token = nuevo;
};
