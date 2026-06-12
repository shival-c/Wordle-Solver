module.exports = {
    webpack: {
        configure: (config) => {
            config.resolve.fullySpecified = false;
            return config;
        },
    },
};
